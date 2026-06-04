"""
Ollama LLM service — wraps HTTP calls to local Ollama instance
"""
import httpx
import json
import logging
from config import settings

logger = logging.getLogger(__name__)


class OllamaService:
    def __init__(self):
        self.base_url = settings.OLLAMA_BASE_URL
        self.model = settings.OLLAMA_MODEL
        self.timeout = settings.OLLAMA_TIMEOUT

    async def generate(self, prompt: str, system: str = "") -> str:
        """Send a prompt to Ollama and return the response text."""
        payload = {
            "model": self.model,
            "prompt": prompt,
            "system": system,
            "stream": False,
            "options": {
                "temperature": 0.7,
                "top_p": 0.9,
                "num_predict": 1024,
            },
        }
        try:
            async with httpx.AsyncClient(timeout=self.timeout) as client:
                response = await client.post(
                    f"{self.base_url}/api/generate",
                    json=payload,
                )
                response.raise_for_status()
                data = response.json()
                return data.get("response", "").strip()
        except httpx.ConnectError:
            logger.error("Cannot connect to Ollama. Is it running?")
            raise RuntimeError("Ollama service is not available. Please start Ollama with: ollama serve")
        except httpx.TimeoutException:
            logger.error("Ollama request timed out")
            raise RuntimeError("Ollama request timed out. Try a shorter prompt or increase timeout.")
        except Exception as e:
            logger.error(f"Ollama error: {e}")
            raise

    async def generate_json(self, prompt: str, system: str = "") -> dict:
        """Generate and parse JSON response from Ollama."""
        json_system = system + "\n\nIMPORTANT: Respond ONLY with valid JSON. No markdown, no explanation."
        text = await self.generate(prompt, json_system)
        # Strip markdown code fences if present
        text = text.strip()
        if text.startswith("```"):
            lines = text.split("\n")
            text = "\n".join(lines[1:-1]) if len(lines) > 2 else text
        try:
            return json.loads(text)
        except json.JSONDecodeError:
            # Attempt to extract JSON object from response
            import re
            match = re.search(r"\{.*\}", text, re.DOTALL)
            if match:
                return json.loads(match.group())
            raise ValueError(f"Could not parse JSON from Ollama response: {text[:200]}")

    async def health_check(self) -> bool:
        """Check if Ollama is running and the model is available."""
        try:
            async with httpx.AsyncClient(timeout=5) as client:
                response = await client.get(f"{self.base_url}/api/tags")
                if response.status_code == 200:
                    models = response.json().get("models", [])
                    model_names = [m.get("name", "").split(":")[0] for m in models]
                    return self.model.split(":")[0] in model_names
            return False
        except Exception:
            return False


ollama_service = OllamaService()

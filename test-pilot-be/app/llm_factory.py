from __future__ import annotations

import logging

from langchain_core.language_models.chat_models import BaseChatModel
from langchain_google_genai import ChatGoogleGenerativeAI
from langchain_groq import ChatGroq
from langchain_openai import ChatOpenAI

from app.config import settings

log = logging.getLogger(__name__)


def get_llm(model_override: str | None = None) -> BaseChatModel:
    """Return a chat model instance for the configured provider."""
    provider = settings.LLM_PROVIDER.lower()
    model_name = model_override or settings.LLM_MODEL

    if provider == "groq":
        if "gemini" in model_name or "gpt" in model_name:
            model_name = "meta-llama/llama-4-scout-17b-16e-instruct"
        return ChatGroq(model=model_name)

    if provider == "openai":
        if "gemini" in model_name or "llama" in model_name:
            model_name = "gpt-5-mini"
        return ChatOpenAI(model=model_name)

    if provider != "gemini":
        log.warning("Unknown LLM_PROVIDER '%s'. Falling back to Gemini.", provider)

    if "llama" in model_name or "gpt" in model_name:
        model_name = "gemini-flash-lite-latest"

    return ChatGoogleGenerativeAI(model=model_name)

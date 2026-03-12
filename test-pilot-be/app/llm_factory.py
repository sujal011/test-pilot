from langchain_core.language_models.chat_models import BaseChatModel
from langchain_google_genai import ChatGoogleGenerativeAI
from langchain_groq import ChatGroq
from langchain_openai import ChatOpenAI

from app.config import settings

def get_llm(model_override: str | None = None) -> BaseChatModel:
    """
    Returns an LLM instance based on the configured LLM_PROVIDER.
    You can optionally override the model name.
    """
    provider = settings.LLM_PROVIDER.lower()
    
    # If the user sets specific model overrides for a provider when switching, we can handle it here
    # Defaulting to LLM_MODEL env variable for the current provider
    model_name = model_override or settings.LLM_MODEL

    if provider == "groq":
        # For Groq, the model name might typically be something like 'llama3-70b-8192'
        # To avoid failure when switching providers without changing LLM_MODEL check the string
        if "gemini" in model_name:
            model_name = "meta-llama/llama-4-scout-17b-16e-instruct"  # fallback default for groq if still set to gemini
        return ChatGroq(
            model=settings.LLM_MODEL,
        )
    elif provider == "openai":
        # For OpenAI, default could be 'gpt-4o' or 'gpt-4o-mini'
        if "gemini" in model_name:
            model_name = "gpt-5-mini"
        return ChatOpenAI(
            model=settings.LLM_MODEL,
        )
    else:
        # Default fallback to Gemini
        if provider != "gemini":
            import logging
            logging.warning(f"Unknown LLM_PROVIDER '{provider}'. Falling back to Gemini.")
            
        if "llama" in model_name or "gpt" in model_name:
            model_name = "gemini-flash-lite-latest"
            
        return ChatGoogleGenerativeAI(
            model=settings.LLM_MODEL,
        )

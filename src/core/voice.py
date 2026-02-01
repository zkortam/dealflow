import os

from elevenlabs.client import ElevenLabs
from elevenlabs.conversational_ai.conversation import (
    Conversation,
    ConversationInitiationData,
)
from elevenlabs.conversational_ai.default_audio_interface import (
    DefaultAudioInterface,
)


class VoiceCoach:
    def __init__(self):
        self.client = ElevenLabs(api_key=os.getenv("ELEVENLABS_API_KEY"))
        self.agent_id = os.getenv("ELEVENLABS_AGENT_ID")

    def start_session(
        self, scenario_prompt: str, first_message: str
    ) -> Conversation:
        """Start a voice roleplay session with dynamic context override."""
        override = {
            "agent": {
                "system_prompt": scenario_prompt,
                "first_message": first_message,
            }
        }

        config = ConversationInitiationData(
            conversation_config_override=override
        )

        self._transcript: list[dict[str, str]] = []

        conversation = Conversation(
            client=self.client,
            agent_id=self.agent_id,
            config=config,
            requires_auth=True,
            audio_interface=DefaultAudioInterface(),
            callback_agent_response=lambda text: self._transcript.append(
                {"role": "agent", "text": text}
            ),
            callback_user_transcript=lambda text: self._transcript.append(
                {"role": "user", "text": text}
            ),
        )

        conversation.start_session(user_id=None)
        return conversation

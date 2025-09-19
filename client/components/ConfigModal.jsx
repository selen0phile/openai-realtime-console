import { useState, useEffect } from "react";
import { X, Save, RefreshCcw } from "react-feather";
import Button from "./Button";

// alloy, ash, ballad, coral, echo, fable, onyx, nova, sage, shimmer, and verse
const AVAILABLE_VOICES = [
    { value: "alloy", label: "Alloy" },
    { value: "ash", label: "Ash" },
    { value: "ballad", label: "Ballad" },
    { value: "coral", label: "Coral" },
    { value: "echo", label: "Echo" },
    // { value: "fable", label: "Fable" },
    // { value: "onyx", label: "Onyx" },
    { value: "nova", label: "Nova" },
    { value: "sage", label: "Sage" },
    { value: "shimmer", label: "Shimmer" },
    { value: "verse", label: "Verse" }
];

export default function ConfigModal({ isOpen, onClose, onSave }) {
    const [characterDescription, setCharacterDescription] = useState("");
    const [scenario, setScenario] = useState("");
    const [systemPrompt, setSystemPrompt] = useState("");
    const [selectedVoice, setSelectedVoice] = useState("alloy");

    // Load settings from localStorage on component mount
    useEffect(() => {
        const savedCharacterDescription = localStorage.getItem("openai-realtime-character-description");
        const savedScenario = localStorage.getItem("openai-realtime-scenario");
        const savedPrompt = localStorage.getItem("openai-realtime-system-prompt");
        const savedVoice = localStorage.getItem("openai-realtime-voice");

        if (savedCharacterDescription) setCharacterDescription(savedCharacterDescription);
        else
            setCharacterDescription("You are a working male of 25 living in Virginia.");

        if (savedScenario) setScenario(savedScenario);
        else
            setScenario("You just lost your job and are feeling distressed. You are feeling like you are going to die. You cannot afford to lose your home. You are trying to find a new job. You are lost and confused.");

        if (savedPrompt) setSystemPrompt(savedPrompt);
        else
            setSystemPrompt("You are acting as a Character in a story. Your character description is:\n" + savedCharacterDescription + "\n\nThe scenario is:\n" + savedScenario + "\n\nYou are trying to act out the scenario as your character. Be as natural and conversational as possible.");

        if (savedVoice) setSelectedVoice(savedVoice);
        else
            setSelectedVoice("alloy");

    }, []);

    const handleSave = async () => {
        try {
            const response = await fetch("/config", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ instructions: systemPrompt.trim(), voice: selectedVoice }),
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            // Save to localStorage
            localStorage.setItem("openai-realtime-system-prompt", systemPrompt);
            localStorage.setItem("openai-realtime-character-description", characterDescription);
            localStorage.setItem("openai-realtime-scenario", scenario);
            localStorage.setItem("openai-realtime-voice", selectedVoice);
            onSave({ systemPrompt, voice: selectedVoice });
            onClose();
        } catch (error) {
            console.error("Failed to save config:", error);
            // Still save to localStorage even if API fails
            localStorage.setItem("openai-realtime-system-prompt", systemPrompt);
            localStorage.setItem("openai-realtime-character-description", characterDescription);
            localStorage.setItem("openai-realtime-scenario", scenario);
            localStorage.setItem("openai-realtime-voice", selectedVoice);
            onSave({ systemPrompt, voice: selectedVoice });
            onClose();
        }
    };

    const handleCancel = () => {
        // Reset to saved values
        const savedPrompt = localStorage.getItem("openai-realtime-system-prompt");
        const savedCharacterDescription = localStorage.getItem("openai-realtime-character-description");
        const savedScenario = localStorage.getItem("openai-realtime-scenario");
        const savedVoice = localStorage.getItem("openai-realtime-voice");
        if (savedPrompt) {
            setSystemPrompt(savedPrompt);
        }
        if (savedCharacterDescription) {
            setCharacterDescription(savedCharacterDescription);
        }
        if (savedScenario) {
            setScenario(savedScenario);
        }
        if (savedVoice) {
            setSelectedVoice(savedVoice);
        }
        onClose();
    };

    const handleRefreshSystemPrompt = () => {
        setSystemPrompt("You are acting as a Character in a story. Your character description is:\n" + characterDescription + "\n\nThe scenario is:\n" + scenario + "\n\nYou are trying to act out the scenario as your character. Be as natural and conversational as possible.");
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 w-full max-w-4xl mx-4 max-h-[80vh] overflow-y-auto">
                <div className="flex items-center justify-between mb-4">
                    <h2 className="text-xl font-bold">Configuration</h2>
                    <button
                        onClick={handleCancel}
                        className="p-1 hover:bg-gray-100 rounded"
                    >
                        <X size={20} />
                    </button>
                </div>

                <div className="flex items-start gap-6">
                    <div className="mb-6">
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Character Description
                        </label>
                        <textarea
                            value={characterDescription}
                            onChange={(e) => setCharacterDescription(e.target.value)}
                            className="w-full h-32 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-vertical"
                            placeholder="Enter your character description here..."
                        />
                        <p className="mt-2 text-sm text-gray-500">
                            This description will be used to guide the AI's behavior and personality during the conversation.
                        </p>
                    </div>

                    <div className="mb-6">
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Scenario
                        </label>
                        <textarea
                            value={scenario}
                            onChange={(e) => setScenario(e.target.value)}
                            className="w-full h-32 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-vertical"
                            placeholder="Enter your scenario here..."
                        />
                        <p className="mt-2 text-sm text-gray-500">
                            This scenario will be used to guide the AI's behavior and personality during the conversation.
                        </p>
                    </div>
                </div>

                <div className="mb-6">
                    <div className="flex items-center gap-2 mb-2">
                        <label className="block text-sm font-medium text-gray-700">
                            System Prompt
                        </label>
                        <button className="bg-gray-500 hover:bg-gray-600 text-white rounded-full p-2 flex items-center gap-2" onClick={handleRefreshSystemPrompt}>
                            <RefreshCcw size={16} />
                            Generate
                        </button>
                    </div>
                    <div className="flex-1">
                        <textarea
                            value={systemPrompt}
                            onChange={(e) => setSystemPrompt(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-vertical"
                            placeholder="Enter your system prompt here..."
                            rows={10}
                        />
                    </div>
                    <p className="mt-2 text-sm text-gray-500">
                        This prompt will guide the AI's behavior and personality during the conversation.
                    </p>
                </div>

                <div className="mb-6">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        Voice
                    </label>
                    <select
                        value={selectedVoice}
                        onChange={(e) => setSelectedVoice(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                        {AVAILABLE_VOICES.map((voice) => (
                            <option key={voice.value} value={voice.value}>
                                {voice.label}
                            </option>
                        ))}
                    </select>
                    <p className="mt-2 text-sm text-gray-500">
                        Choose the voice that the AI will use for audio responses.
                    </p>
                </div>

                <div className="flex gap-3 justify-end">
                    <Button
                        onClick={handleCancel}
                        className="bg-gray-500 hover:bg-gray-600"
                    >
                        Cancel
                    </Button>
                    <Button
                        onClick={handleSave}
                        className="bg-blue-600 hover:bg-blue-700"
                        icon={<Save size={16} />}
                    >
                        Save
                    </Button>
                </div>
            </div>
        </div>
    );
}

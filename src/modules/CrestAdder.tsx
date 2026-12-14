import { useState } from "react";
import type { CrestEntry, SilksongSave } from "../types/silksong";

interface CrestAdderProps {
    // Parsed Silksong save from App
    // Treat as read-only, edit a clone
    save: SilksongSave;
    // Pass edited copy to App
    onChange: (next: SilksongSave) => void;
}

function getCrestEntries(data: SilksongSave): CrestEntry[] | null {
    return data.playerData?.ToolEquips?.savedData ?? null;
}

// Crest name mapping
// [WARNING] value of "custom" is not checked against real crests
const CRESTS = new Map([
    ["Hunter", "Hunter (Lvl 1)"],
    ["Hunter_v2", "Hunter (Lvl 2)"],
    ["Hunter_v3", "Hunter (Lvl 3)"],
    ["Reaper", "Reaper"],
    ["Wanderer", "Wanderer"],
    ["Warrior", "Beast"],
    ["Toolmaster", "Architect"],
    ["Witch", "Witch"],
    ["Spell", "Shaman"],
    ["Cursed", "Cursed"],
    ["Cloakless", "Cloakless"],
    ["Seafarer", "Seafarer (Lvl 1)"],
    ["Seafarer_v2", "Seafarer (Lvl 2)"],
]);

export default function CrestAdder({ save, onChange }: CrestAdderProps) {
    // Selected crest id ("" = no selection)
    const [picked, setPicked] = useState("");
    const [custom, setCustom] = useState("");
    const [message, setMessage] = useState<{
        ok: boolean;
        text: string;
    } | null>(null);

    const currentCrest = save.playerData?.CurrentCrestID;
    const crestNames = (getCrestEntries(save) ?? []).map((c) => c.Name);

    // Array of crests not in the save as [id, readable name]
    const available = [...CRESTS.entries()].filter(
        ([id]) => !crestNames.includes(id),
    );

    const selected =
        picked === "Custom" || available.some(([id]) => id === picked)
            ? picked
            : (available[0]?.[0] ?? "Custom");

    const crestToAdd = (selected === "Custom" ? custom : selected).trim();

    const addCrest = () => {
        if (!crestToAdd) return;
        if (crestNames.includes(crestToAdd)) {
            setMessage({
                ok: false,
                text: `${crestToAdd} is already in the save.`,
            });
            return;
        }

        const next = structuredClone(save); // Copy of `save`
        const entries = getCrestEntries(next);
        if (!entries || entries.length === 0) {
            setMessage({
                ok: false,
                text: `Couldn't find a "playerData.ToolEquips.savedData" list with an existing crest to copy.`,
            });
            return;
        }

        // Create and add new entry
        const entry: CrestEntry = {
            Name: crestToAdd,
            Data: {
                IsUnlocked: true,
                DisplayNewIndicator: false,
            },
        };
        entries.push(entry);

        onChange(next);
        setMessage({ ok: true, text: `Added ${CRESTS.get(crestToAdd)}.` });
    };

    return (
        <div className="w-full bg-[#1b263b] rounded-lg shadow-lg p-5 space-y-4">
            <h2 className="text-xl font-bold text-white text-center">
                Crest Adder
            </h2>

            <div className="space-y-3 text-sm text-white">
                <div>
                    <span className="font-semibold">Equipped crest: </span>
                    <span className="text-green-400">
                        {typeof currentCrest === "string"
                            ? currentCrest
                            : "not found"}
                    </span>
                </div>
                <div>
                    <p className="font-semibold mb-1">
                        Crests in save ({crestNames.length})<br></br>
                        Crest | Name in Save File
                    </p>
                    {crestNames.length > 0 ? (
                        <ul className="list-disc list-inside text-gray-300">
                            {crestNames.map((name) => (
                                <li key={name}>
                                    {CRESTS.get(name) ?? name} | {name}
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <p className="text-gray-400">None found</p>
                    )}
                </div>
                <div className="space-y-2">
                    <select
                        value={selected}
                        onChange={(e) => setPicked(e.target.value)}
                        className="w-full p-2 rounded bg-[#24344d] text-white border border-blue-400"
                    >
                        {available.map(([id, readableName]) => (
                            <option key={id} value={id}>
                                {readableName}
                            </option>
                        ))}
                        <option value="Custom">Custom...</option>
                    </select>
                    {selected === "Custom" && (
                        <input
                            type="text"
                            placeholder="Crest name"
                            value={custom}
                            onChange={(e) => setCustom(e.target.value)}
                            className="w-full p-2 rounded bg-[#24344d] text-white border border-blue-400 focus:outline-none"
                        />
                    )}
                    <button
                        onClick={addCrest}
                        disabled={!crestToAdd}
                        className="bg-blue-600 hover:bg-blue-500 disabled:bg-gray-600 text-white font-semibold py-2 px-4 rounded w-full transition-colors"
                    >
                        Add Crest
                    </button>
                    {message && (
                        <p
                            className={`text-center ${message.ok ? "text-green-400" : "text-red-400"}`}
                        >
                            {message.text}
                        </p>
                    )}
                </div>
            </div>
        </div>
    );
}

export interface CrestEntry {
    Name: string;
    Data: unknown;
}

export interface SilksongSave {
    playerData: {
        CurrentCrestID?: string;
        PreviousCrestID?: string;
        ToolEquips?: { savedData: CrestEntry[] };
    };
}

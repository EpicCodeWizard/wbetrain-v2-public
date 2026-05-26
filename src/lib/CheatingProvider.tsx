import { createContext, Dispatch, SetStateAction } from "react";

export const CheatingContext = createContext<{
    isCheating: boolean;
    setIsCheating: Dispatch<SetStateAction<boolean>>;
}>({
    isCheating: true,
    setIsCheating: () => {}
});

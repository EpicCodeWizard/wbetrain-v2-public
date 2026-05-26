import { createContext, Dispatch, SetStateAction } from "react";

export const NavbarContext = createContext<{
    showNavbar: boolean;
    setShowNavbar: Dispatch<SetStateAction<boolean>>;
}>({
    showNavbar: true,
    setShowNavbar: () => {}
});

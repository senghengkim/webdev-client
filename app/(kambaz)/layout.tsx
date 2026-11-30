import { AccountProvider } from "./account/AccountContext";
import Session from "./account/Session";
import "./kambaz.css";
import KambazNavigation from "./Navigation";
import {ReactNode} from "react";

export default function KambazLayout({
                                         children,
                                     }: Readonly<{ children: ReactNode }>) {
    return (
        <AccountProvider>
            <Session>
                <div id="wd-kambaz" className="font-sans">
                    <KambazNavigation />
                    <div className="wd-main-content-offset p-3">{children}</div>
                </div>
            </Session>
        </AccountProvider>
    );
}

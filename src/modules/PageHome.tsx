import React, { useState, useEffect } from 'react';
import Sidebar from '../app/layout/Sidebar.tsx';
import Home from './home/Home.tsx';
import Setting from "./setting/Setting.tsx";
import ExplorePrompt from "./prompt/explore/ExplorePrompt.tsx";
import MyPrompt from "./prompt/my/MyPrompt.tsx";
import { checkAuth } from '../services/authentication/authentication-service.tsx';
import {useNavigate, useParams} from "react-router-dom";
import Login from './login/Login.tsx';
import Chat from "./home/Chat.tsx";
import SettingAdmin from "./setting/SettingAdmin.tsx";
import Share from "./home/Share.tsx";

type PageNames = "chat" | "setting" |"admin" |"explore-prompt" | "my-prompt"|"home" | "share";

const PageHome: React.FC = () => {
    const { PageName,id } = useParams<{ id?: string; PageName?: string }>();
    const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
    const [isRefreshing] = useState<boolean>(false);
    const navigate = useNavigate();

    const activePage: PageNames = (["chat", "setting","admin", "explore-prompt", "my-prompt","home","share"]
        .includes(PageName || "")
        ? PageName
        : "home") as PageNames;

    useEffect(() => {
        console.log("Name Page is:", PageName);
        console.log("Active Page is:", activePage);
        console.log("ID changed, reloading...", id);

        const checkAuthStatus = async () => {
            const { authenticated } = await checkAuth();
            setIsAuthenticated(authenticated);
            if(!authenticated){
                navigate("/login");
            }
        };

        checkAuthStatus();
    }, [id, PageName]);

    if (isRefreshing) {
        return <div>Loading...</div>;
    }


    return (
        !isAuthenticated ? (
            <Login />
        ) : (
            <div className="flex h-screen w-screen bg-[#F6F7F9] justify-between p-0 font-sans">
                {isAuthenticated &&(
                    <Sidebar />
                )}
                <div className="flex-grow overflow-x-hidden">
                    {activePage === "chat" && <Chat id={id} />}
                    {activePage === "home" && <Home id={id} />}
                    {activePage === "share" && <Share id={id} />}
                    {activePage === "setting" && <Setting />}
                    {activePage === "admin" && <SettingAdmin />}
                    {activePage === "explore-prompt" && <ExplorePrompt />}
                    {activePage === "my-prompt" && <MyPrompt />}
                </div>
            </div>
        )
    );
};

export default PageHome;

import React, { useState, useEffect } from 'react';
import Sidebar from '../app/layout/Sidebar.tsx';
import Home from './home/Home.tsx';
import Setting from "./setting/Setting.tsx";
import Medicine from "./medicine/Medicine.tsx";

// import { checkAuth } from '../services/authentication/authentication-service.tsx';
import {useNavigate, useParams} from "react-router-dom";
import Login from './login/Login.tsx';
import Service from "./service/Service.tsx";
import Department from "./department/Department.tsx";
import Hr from "./hr/Hr.tsx";

type PageNames = "medicine" | "setting" |"service" | "hr"|"home" | "department";

const PageHome: React.FC = () => {
    const { PageName,id } = useParams<{ id?: string; PageName?: string }>();
    const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
    const [isRefreshing] = useState<boolean>(false);
    const navigate = useNavigate();

    const activePage: PageNames = (["medicine", "setting", "service", "hr","home","department"]
        .includes(PageName || "")
        ? PageName
        : "home") as PageNames;

    useEffect(() => {
        console.log("Name Page is:", PageName);
        console.log("Active Page is:", activePage);
        const checkAuthStatus = async () => {
            // const { authenticated } = await checkAuth();
            // setIsAuthenticated(authenticated);
            setIsAuthenticated(true);
            if(false) {
                navigate("/login");
            }
            // if(!authenticated){
            //     navigate("/login");
            // }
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
                    {activePage === "home" && <Home />}
                    {activePage === "medicine" && <Medicine />}
                    {activePage === "service" && <Service />}
                    {activePage === "setting" && <Setting />}
                    {activePage === "hr" && <Hr />}
                    {activePage === "department" && <Department />}

                </div>
            </div>
        )
    );
};

export default PageHome;

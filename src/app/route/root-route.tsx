import {BrowserRouter as Router, Routes, Route, useParams, Navigate} from 'react-router-dom';
import Login from '../../modules/login/Login.tsx';
import PageHome  from "../../modules/PageHome.tsx";
import {useEffect} from "react";

export const RootRoute = () => {
    const darkmode = localStorage.getItem("theme");
    useEffect(() => {
        if(darkmode==="dark"){
            document.documentElement.classList.add("dark");
        }
    });
    const ProtectedPage = () => {
        const { PageName } = useParams();
        const role = localStorage.getItem("role");

        if (PageName === "admin"&& role !== "SUPER_ADMIN"&& role!=="ADMIN"&& role!=="HR"&& role!=="DEVICE_ADMIN"&& role!=="OWNER") {
            return <Navigate to="/" replace />;
        }
        if (PageName === "setting"&& role !== "PRIOR_USER") {
            return <Navigate to="/" replace />;
        }

        return <PageHome />;
    };
    return (
        <Router>
            <Routes>
                <Route path="/" element={<PageHome />} />
                <Route path="/home" element={<PageHome />} />
                <Route path="/:PageName" element={<ProtectedPage />} />
                <Route path="/:PageName/:id" element={<ProtectedPage />} />
                <Route path="/login" element={<Login />} />
            </Routes>
        </Router>
    )
}

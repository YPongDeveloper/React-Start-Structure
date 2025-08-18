import React, { useState} from "react";
import { Alert, Snackbar } from "@mui/material";
import { loginService } from "../../services/authentication/authentication-service";
import EmployeeLogin from "../../assets/images/employeeLogin.png";
import LoginFail from "../../assets/images/LoginFail.png";
import {useNavigate} from "react-router-dom";

const Login: React.FC = () => {
    const navigate = useNavigate();
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [showPopup, setShowPopup] = useState(false);
    const [popupMessage, setPopupMessage] = useState("");
    const [isLoginSuccess, setIsLoginSuccess] = useState(false);
    const [alertOpen, setAlertOpen] = useState(false);
    const [alertMessage, setAlertMessage] = useState("");
    const handleLogin = async () => {
        if (!username || !password) {
            setAlertMessage("Please enter both username and password!");
            setAlertOpen(true);
            return;
        }
        const result = await loginService(username, password);

        if (result.success) {
            setIsLoginSuccess(true);
            setPopupMessage("Login successful! Redirecting...");
            setShowPopup(true);

            setTimeout(() => {
                setShowPopup(false);
                navigate("/home/"+0);

            }, 2000);
        } else {
            setIsLoginSuccess(false);
            setPopupMessage(result.message || "Incorrect username or password!");
            setShowPopup(true);
            setPassword("");
            setTimeout(() => {
                setShowPopup(false);
            }, 3000);
        }
    };

    const closePopup = () => {
        setShowPopup(false);
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
        if (e.key === "Enter") {
            handleLogin();
        }
    };

    return (
        <div
            className="flex justify-center items-center h-screen bg-[#9CD85B]"
            onKeyDown={handleKeyDown}
            tabIndex={0}
        >
            <div className="flex flex-col items-center justify-center gap-5">
                <h1 className="text-white text-4xl">Log in</h1>
                <div className="bg-white w-full max-w-md p-8 rounded-lg shadow-lg space-y-10 text-center">
                    <div className="flex flex-col gap-4 w-full">
                        <input
                            type="text"
                            placeholder="Username"
                            className="w-full max-w-xs h-12 px-4 text-lg border border-gray-700 rounded-lg outline-none"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                        />
                        <input
                            type="password"
                            placeholder="Password"
                            className="w-full max-w-xs h-12 px-4 text-lg border border-gray-700 rounded-lg outline-none"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                        />
                    </div>
                    <button
                        className="w-full max-w-xs h-12 bg-black text-white text-lg rounded-lg  hover:bg-dark-prior hover:text-dark-background transition-colors"
                        onClick={handleLogin}
                    >
                        Login
                    </button>
                </div>

            </div>
            <Snackbar
                open={alertOpen}
                autoHideDuration={2000}
                onClose={() => setAlertOpen(false)}
                anchorOrigin={{ vertical: "top", horizontal: "center" }}
            >
                <Alert onClose={() => setAlertOpen(false)} severity="warning">
                    {alertMessage}
                </Alert>
            </Snackbar>
            {showPopup && (
                <div className="fixed top-0 left-0 w-full h-full bg-black bg-opacity-50 flex justify-center items-center z-50">
                    <div className="bg-white p-6 rounded-lg text-center relative w-80">
                        {!isLoginSuccess&&<button
                            className="absolute top-2 right-2 text-xl font-bold"
                            onClick={closePopup}
                        >
                            &times;
                        </button>}
                        <img
                            src={isLoginSuccess ? EmployeeLogin : LoginFail}
                            alt="Popup Icon"
                            className="mx-auto mb-4 w-16 h-16"
                        />
                        <p className="text-lg">{popupMessage}</p>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Login;

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import fetchProviderList from "../../../../services/chat/providerListServices.tsx";
import { ModelList } from "../../../../model/ModelListResponse.tsx";
import { ProviderList } from "../../../../model/ProviderListResponse.tsx";
import fetchModelList from "../../../../services/chat/FetchModelList.tsx";
import insertPromptToChat from "../../../../services/chat/InsertPromptToChat.tsx";
import {useNavigate} from "react-router-dom";
import {Alert, Snackbar} from "@mui/material";

const NewChatPopup: React.FC<{ onClose: () => void; promptId: number }> = ({ onClose, promptId }) => {
    const navigate = useNavigate();
    const [providers, setProviders] = useState<ProviderList[] | null>([]);
    const [models, setModels] = useState<ModelList[]>([]);
    const [selectedProvider, setSelectedProvider] = useState<number>();
    const [selectedModel, setSelectedModel] = useState<number>();
    const [alertOpen, setAlertOpen] = useState(false);
    const [alertMessage, setAlertMessage] = useState("");
    const [typeAlert, setTypeAlert] = useState<"error" | "warning" | "info" | "success">("success");
    useEffect(() => {
        fetchProviderList().then(setProviders);

    }, []);

    const handleProviderChange = async (e: React.ChangeEvent<HTMLSelectElement>) => {
        const chatModelGroupId = Number(e.target.value);
        setSelectedProvider(chatModelGroupId);
        setSelectedModel(undefined);
        const models = await fetchModelList(chatModelGroupId);
        if (models) {
            setModels(models);
        }
    };

    const handleDone = async () => {
        const responseId = await insertPromptToChat(promptId,selectedModel,undefined);
        if(responseId){
            navigate("/chat/"+responseId);
        }else{
            setAlertMessage("Fail to New Chat with prompt.");
            setTypeAlert("error");
            setAlertOpen(true);
        }

    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center dark:text-dark-text">
            <div className="bg-white dark:bg-dark-background p-6 rounded shadow-lg w-80 space-y-4">
                <h2 className="text-lg font-semibold mb-2">Create New Chat With Prompt</h2>

                <div>
                    <label className="block text-sm mb-1">Select Provider</label>
                    <select
                        className="w-full p-2 border rounded dark:text-dark-background"
                        value={selectedProvider}
                        onChange={handleProviderChange}
                    >
                        <option value="">Choose Provider</option>
                        {providers && providers.map((p) => (
                            <option key={p.chatModelGroupId} value={p.chatModelGroupId}>
                                {p.aiGroupName}
                            </option>
                        ))}
                    </select>
                </div>

                <AnimatePresence>
                    {models.length > 0 && (
                        <motion.div
                            key="model-dropdown"
                            initial={{ opacity: 0, y: -10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            transition={{ duration: 0.5 }}
                        >
                            <label className="block text-sm mb-1 mt-2">Select Model</label>
                            <select
                                className="w-full p-2 border rounded dark:text-dark-background"
                                value={selectedModel}
                                onChange={(e) => setSelectedModel(Number(e.target.value))}
                            >
                                <option value="">Choose Model</option>
                                {models.map((m) => (
                                    <option key={m.chatModelInfoId} value={m.chatModelInfoId}>
                                        {m.chatModelName}
                                    </option>
                                ))}
                            </select>
                        </motion.div>
                    )}
                </AnimatePresence>

                <div className="flex justify-end gap-2 pt-4">
                    <button
                        className="px-4 py-1 bg-red-500 rounded hover:bg-red-800"
                        onClick={onClose}
                    >
                        Cancel
                    </button>
                    <button
                        disabled={!selectedProvider || !selectedModel}
                        className="px-4 py-1 bg-green-600 text-white rounded hover:bg-green-400 disabled:opacity-50"
                        onClick={handleDone}
                    >
                        Done
                    </button>
                </div>
            </div>
            <Snackbar
                open={alertOpen}
                autoHideDuration={2000}
                onClose={() => setAlertOpen(false)}
                anchorOrigin={{vertical: "top", horizontal: "center"}}
            >
                <Alert onClose={() => setAlertOpen(false)} severity={typeAlert}>
                    {alertMessage}
                </Alert>
            </Snackbar>
        </div>
    );
};
export default NewChatPopup;

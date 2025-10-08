import React, { createContext, useState, useContext, useEffect } from "react";
import qs from "qs";
import _ from "lodash";
import { axios } from "../App";

// Create Context
export const Tasks = createContext();

// Provider Component
export const TaskProvider = ({ children }) => {
    const [tasks, setTasks] = useState([]);

    const fetch_tasks = async () => {
        try {
            const queryObject = {
                populate: "*",
                pagination: {
                    limit: 99999,
                },
            };


            const response = await axios.get(
                `tasks?${qs.stringify(queryObject)}`
            );

            if (response?.data) {
                setTasks(
                    response?.data?.data?.map((item) => ({
                        id: item?.id,
                        ...item?.attributes,
                    }))
                );
            }
        } catch (err) {
            console.error(err);
        }
    };

    useEffect(() => {
        fetch_tasks();
    }, []);

    return (
        <Tasks.Provider value={{ tasks, setTasks }}>
            {children}
        </Tasks.Provider>
    );
};

// Custom hook for accessing company details context
export const useTask = () => useContext(Tasks);

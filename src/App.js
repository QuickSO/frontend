import React from "react";
import { Provider } from "react-redux";
import { PersistGate } from "redux-persist/integration/react";
import { store, persistor } from "./redux";
import { BrowserRouter } from "react-router-dom";
import { Main } from "./Main";
import setupInterceptors from "./utils/axios/interceptors";
import { TaskProvider } from "./context/useTask";

const App = (props) => {
  return (
    <Provider store={store}>
      <PersistGate loading={null} persistor={persistor}>
        <TaskProvider>
          <BrowserRouter>
            <Main />
          </BrowserRouter>
        </TaskProvider>
      </PersistGate>
    </Provider>
  );
};

export const axios = setupInterceptors(store);

export default App;

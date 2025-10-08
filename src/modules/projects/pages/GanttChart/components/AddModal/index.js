import React, { useState } from "react";
import { Modal } from "antd";

import GeneralTab from "./components/GeneralTab";

const AddModal = ({ visible, onCancel, onSubmit }) => {
  const [data, setData] = useState({});

  const handleSubmit = () => {
    onSubmit(data);
    onCancel();
  };

  return (
    <Modal
      title="Add New Item"
      visible={visible}
      onOk={handleSubmit}
      onCancel={onCancel}
      width={1000}
      okText="Create"
    >
      <GeneralTab onChange={setData} />
    </Modal>
  );
};

export default AddModal;

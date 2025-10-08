// CustomEditor.js
import React from 'react';
import { Form } from 'antd';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';

const CustomEditor = ({ name, label, required, placeholder, rows, form, ...props }) => (
  <Form.Item
    name={name}
    label={label}
    rules={[
      {
        required: required,
        message: `${label} is required!`,
      },
    ]}
  >
    <ReactQuill
      placeholder={placeholder}
      theme="snow"
    //   style={{ height: `${rows * 30}px` }}
      {...props}
    />
  </Form.Item>
);

export default CustomEditor;

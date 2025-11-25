import React, { useState, useEffect } from "react";
import { Form, Space, Button, Tooltip } from "antd";
import { axios } from "../../../../App";
import { GrDownload } from "react-icons/gr";
import { DeleteOutlined } from "@ant-design/icons";
import { saveAs } from "file-saver";
import { STRAPI_URL } from "../../../../constants";

const buildUrl = (url) => {
  if (!url) return undefined;
  return url.startsWith("http") ? url : `${STRAPI_URL}${url}`;
};

const normalizeFiles = (items = []) =>
  (Array.isArray(items) ? items : [items])
    .filter(Boolean)
    .map((f, idx) => {
      const url = f?.url || f?.attributes?.url;
      return {
        id: f?.id ?? f?.attributes?.id ?? idx,
        uid: f?.uid || String(f?.id ?? idx),
        name: f?.name || f?.attributes?.name || "File",
        size: f?.size || f?.attributes?.size,
        updatedAt: f?.updatedAt || f?.attributes?.updatedAt,
        url,
        response: f?.response || f, // preserve raw for callers like extractMediaIds
      };
    });

const Uploader = (props) => {
  const { required, ...fieldProps } = props; // required is handled via rules
  const [showFile, setShowFile] = useState(false);
  const [fileData, setFileData] = useState(null);
  const [fileList, setFileList] = useState([]);
  const [isUploading, setIsUploading] = useState(false);

  const onDownload = () => {
    const target = props?.multiple ? fileList?.[0] : fileData;
    if (!target) return;
    const url = buildUrl(target?.url || target?.response?.url);
    if (url) saveAs(url, target?.name);
  };

  const onRemoveFile = () => {
    setFileData(null);
    setFileList([]);
    setShowFile(false);

    props?.form?.setFieldsValue({
      [props?.name]: props?.multiple ? [] : null,
    });
  };

  const onChangeFile = async (e) => {
    try {
      setIsUploading(true);

      const incoming = Array.from(e.target.files || []);
      if (!incoming.length) {
        setIsUploading(false);
        return;
      }

      const formData = new FormData();
      incoming.forEach((file) => {
        const uniqueFile = new File([file], `${Date.now()}-${file.name}`, {
          type: file.type,
        });
        formData.append("files", uniqueFile);
      });

      const response = await axios.post("/upload", formData);

      if (response?.data) {
        const normalized = normalizeFiles(response.data);

        if (props?.multiple) {
          const merged = [...fileList, ...normalized];
          setFileList(merged);
          setShowFile(true);
          props?.form?.setFieldsValue({
            [props?.name]: merged,
          });
        } else {
          const first = normalized[0] || null;
          setFileData(first);
          setShowFile(!!first);
          props?.form?.setFieldsValue({
            [props?.name]: first?.id || null,
          });
        }

        setIsUploading(false);
        e.target.value = "";
      }
    } catch (error) {
      console.log(error);
      setIsUploading(false);
    }
  };

  useEffect(() => {
    const incoming = props?.data?.[fieldProps?.name];
    if (!incoming) return;

    if (props?.multiple) {
      const parsed = Array.isArray(incoming?.data)
        ? incoming.data
        : Array.isArray(incoming)
        ? incoming
        : incoming?.data
        ? [incoming.data]
        : [];
      const normalized = normalizeFiles(parsed);
      setFileList(normalized);
      setShowFile(!!normalized.length);
      props?.form?.setFieldsValue({
        [props?.name]: normalized,
      });
    } else {
      setFileData(incoming?.data?.attributes || incoming);
      setShowFile(true);
      const id = incoming?.data?.id || incoming?.id || null;
      if (id) {
        props?.form?.setFieldsValue({
          [props?.name]: id,
        });
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [props?.data]);

  return (
    <Form.Item
      label={isUploading ? `${props?.label} (Uploading...)` : props?.label}
      name={props?.name}
      rules={props?.rules}
      valuePropName="fileList" // prevent AntD from binding to "value" (file inputs cannot be controlled)
      getValueFromEvent={() => undefined} // we manually push values via setFieldsValue
    >
      {/* Allow adding more files for multi; hide input after upload for single */}
      {(props?.multiple || !showFile || !fileData) && (
        <input
          {...fieldProps}
          type="file"
          multiple={props?.multiple}
          onChange={onChangeFile}
          disabled={props?.disabled || isUploading}
          style={{ width: "100%" }}
          value="" // keep native input uncontrolled; file inputs can only be cleared to empty string
        />
      )}

      {!props?.multiple && fileData && showFile && (
        <span style={styles.attachment}>
          <img
            src="https://img.icons8.com/external-inipagistudio-mixed-inipagistudio/344/external-document-computer-and-internet-inipagistudio-mixed-inipagistudio.png"
            alt=""
            style={styles.attachmentIcon}
          />

          <span style={styles.attachmentText}>
            <span style={styles.attachmentName}>{fileData?.name}</span>
            <span style={styles.attachmentSize}>{fileData?.size} KB</span>
          </span>

          <Space>
            <Tooltip placement="top" title="Download File">
              <Button
                icon={<GrDownload style={styles.buttonIcon} />}
                onClick={onDownload}
              />
            </Tooltip>

            <Tooltip placement="top" title="Remove File">
              <Button
                type="danger"
                icon={<DeleteOutlined />}
                onClick={onRemoveFile}
              />
            </Tooltip>
          </Space>
        </span>
      )}

      {props?.multiple && showFile && fileList.length > 0 && (
        <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 8 }}>
          {fileList.map((item) => (
            <span style={styles.attachment} key={item?.uid || item?.id}>
              <img
                src="https://img.icons8.com/external-inipagistudio-mixed-inipagistudio/344/external-document-computer-and-internet-inipagistudio-mixed-inipagistudio.png"
                alt=""
                style={styles.attachmentIcon}
              />

              <span style={styles.attachmentText}>
                <span style={styles.attachmentName}>{item?.name}</span>
                {item?.size && <span style={styles.attachmentSize}>{item?.size} KB</span>}
              </span>

              <Space>
                <Tooltip placement="top" title="Download File">
                  <Button
                    icon={<GrDownload style={styles.buttonIcon} />}
                    onClick={() => {
                      const url = buildUrl(item?.url || item?.response?.url);
                      if (url) saveAs(url, item?.name);
                    }}
                  />
                </Tooltip>

                <Tooltip placement="top" title="Remove File">
                  <Button
                    type="danger"
                    icon={<DeleteOutlined />}
                    onClick={() => {
                      const next = fileList.filter(
                        (f) => f?.uid !== item?.uid && f?.id !== item?.id
                      );
                      setFileList(next);
                      setShowFile(next.length > 0);
                      props?.form?.setFieldsValue({
                        [props?.name]: next,
                      });
                    }}
                  />
                </Tooltip>
              </Space>
            </span>
          ))}
        </div>
      )}
    </Form.Item>
  );
};

const styles = {
  attachment: {
    padding: 12,
    borderRadius: 6,
    display: "flex",
    alignItems: "center",
    border: "2px solid #eff2f3",
    background: "#eff2f3",
  },
  attachmentText: {
    marginLeft: 12,
    flex: 1,
  },
  attachmentName: {
    fontWeight: "bold",
    display: "block",
  },
  attachmentSize: {
    color: "#888",
    display: "block",
    fontSize: 12,
  },
  attachmentIcon: {
    width: 42,
    height: 42,
  },
  buttonIcon: {
    margin: "0 auto",
  },
};

export default Uploader;

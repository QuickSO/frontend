import React, { useState, useEffect } from "react";
import { Layout, Button, Row, Col, Form, Input, notification } from "antd";
import logo from "../../assets/images/logo.png";
import axios from "../../utils/axios";
import { useNavigate, Link } from "react-router-dom";
import { loginUser } from "../../redux/actions/authActions";
import { useDispatch, useSelector } from "react-redux";
import { v4 } from "uuid";
import bgAuth from "../../assets/images/bg-auth.png";

const Page = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const { loggedIn } = useSelector((state) => state?.auth);

  const onFinish = async (values) => {
    try {
      setIsLoading(true);

      const { data } = await axios.post(`/auth/local/register`, {
        username: values?.username,
        email: values?.email,
        password: values?.password,
        fullName: values?.fullName,
        uid: v4(),
      });

      if (data) {
        dispatch(
          loginUser({
            ...data?.user,
            token: data?.jwt,
          })
        );

        notification["success"]({
          message: "Register",
          description: "Register successfully!",
        });

        navigate("/");
      }
    } catch (error) {
      notification["error"]({
        message: "Register",
        description:
          error?.response?.data?.error?.message || "Register failed!",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const onFinishFailed = (errorInfo) => {};

  useEffect(() => {
    if (loggedIn) {
      navigate("/");
    }
  }, []);

  return (
    <Layout style={{ padding: 64 }}>
      <Row style={{ background: "white" }}>
        <Col span={17}>
          <img src={bgAuth} style={styles.image} />
        </Col>

        <Col span={7} style={{ padding: "42px 32px" }}>
          <img
            src={logo}
            alt="Logo"
            style={{ maxHeight: 60, marginBottom: 24 }}
          />

          <Form
            name="basic"
            initialValues={{ remember: true }}
            onFinish={onFinish}
            onFinishFailed={onFinishFailed}
            autoComplete="off"
            layout="vertical"
            disabled={isLoading}
          >
            <Form.Item
              label="Username"
              name="username"
              rules={[{ required: true, message: "Username is required!" }]}
            >
              <Input placeholder="Enter username" />
            </Form.Item>

            <Form.Item
              label="Full name"
              name="fullName"
              rules={[{ required: true, message: "Full name is required!" }]}
            >
              <Input placeholder="Enter full name" />
            </Form.Item>

            <Form.Item
              label="Email"
              name="email"
              rules={[
                { required: true, message: "Email is required!" },
                {
                  type: "email",
                  message: "Email format is invalid!",
                },
              ]}
            >
              <Input placeholder="Enter email" />
            </Form.Item>

            <Form.Item
              label="Password"
              name="password"
              rules={[{ required: true, message: "Password is required!" }]}
            >
              <Input.Password placeholder="Enter password" />
            </Form.Item>

            <Form.Item
              label="Confirm Password"
              name="confirmPassword"
              rules={[
                { required: true, message: "Confirm password is required!" },
                ({ getFieldValue }) => ({
                  validator(_, value) {
                    if (!value || getFieldValue("password") === value) {
                      return Promise.resolve();
                    }

                    return Promise.reject(
                      new Error("Confirmation password does not match!")
                    );
                  },
                }),
              ]}
            >
              <Input.Password placeholder="Confirm password" />
            </Form.Item>

            <Form.Item>
              <Button
                type="primary"
                htmlType="submit"
                block
                loading={isLoading}
              >
                Register
              </Button>
            </Form.Item>
          </Form>

          <p style={{ textAlign: "center" }}>
            Already have an account? <Link to="/login">Login</Link>
          </p>
        </Col>
      </Row>
    </Layout>
  );
};

const styles = {
  image: {
    width: "100%",
    height: "100%",
    objectFit: "cover",
  },
};

export default Page;

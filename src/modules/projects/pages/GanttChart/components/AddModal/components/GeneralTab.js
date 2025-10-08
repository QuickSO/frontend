import React from "react";
import { Form, Row, Col, Select, Input, DatePicker } from "antd";
import moment from "moment";

const { Option } = Select;
const { TextArea } = Input;
const initialValues = {
  startDate: moment(),
  endDate: moment(),
  completeness: 0,
};

const GeneralTab = ({ onChange }) => {
  const [form] = Form.useForm();

  return (
    <Form
      name="basic"
      initialValues={initialValues}
      onFinish={() => {}}
      onValuesChange={(changedValues, allValues) => onChange(allValues)}
      autoComplete="off"
      layout="vertical"
      form={form}
    >
      <Row gutter={16}>
        <Col className="gutter-row" span={18}>
          <Form.Item
            label="Name"
            name="name"
            rules={[{ required: true, message: "Name is required!" }]}
          >
            <Input placeholder="Enter task name" />
          </Form.Item>
        </Col>

        <Col className="gutter-row" span={6}>
          <Form.Item label="Type" name="type">
            <Select defaultValue="task">
              <Option value="task">Task</Option>
              <Option value="milestone">Milestone</Option>
            </Select>
          </Form.Item>
        </Col>

        <Col className="gutter-row" span={6}>
          <Form.Item
            label="Start Date"
            name="startDate"
            rules={[{ required: true, message: "Start date is required!" }]}
          >
            <DatePicker
              placeholder="Choose start date"
              style={{ width: "100%" }}
            />
          </Form.Item>
        </Col>

        <Col className="gutter-row" span={6}>
          <Form.Item
            label="End Date"
            name="endDate"
            rules={[{ required: true, message: "End date is required!" }]}
          >
            <DatePicker
              placeholder="Choose end date"
              style={{ width: "100%" }}
            />
          </Form.Item>
        </Col>

        <Col className="gutter-row" span={6}>
          <Form.Item
            label="Completeness"
            name="completeness"
            rules={[
              {
                required: true,
                message: "Percent of completeness is required!",
              },
            ]}
          >
            <Input type="number" placeholder="Enter % of completeness" />
          </Form.Item>
        </Col>

        <Col className="gutter-row" span={6}>
          <Form.Item label="Color" name="color">
            <Input type="color" />
          </Form.Item>
        </Col>

        <Col className="gutter-row" span={8}>
          <Form.Item label="Parent Task" name="parentTask">
            <Select showSearch defaultValue="2020">
              <Option value="2020">2020 Projects</Option>
            </Select>
          </Form.Item>
        </Col>

        <Col className="gutter-row" span={8}>
          <Form.Item label="Predecessor Task" name="predecessorTask">
            <Select showSearch defaultValue="june">
              <Option value="june">June Projects</Option>
            </Select>
          </Form.Item>
        </Col>

        <Col className="gutter-row" span={8}>
          <Form.Item label="Ancessor Task" name="ancessorTask">
            <Select showSearch defaultValue="august">
              <Option value="august">August Projects</Option>
            </Select>
          </Form.Item>
        </Col>

        <Col className="gutter-row" span={24}>
          <Form.Item label="Description" name="description">
            <TextArea placeholder="Enter description" rows={4} />
          </Form.Item>
        </Col>
      </Row>
    </Form>
  );
};

export default GeneralTab;

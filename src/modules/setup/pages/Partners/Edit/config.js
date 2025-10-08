import { axios } from "../../../../../App";
import config from "../config";

export const makeConfig = ({ navigate }) => ({
  id: `${config?.plural}-edit`,
  title: `Edit ${config?.entityNames?.singular}`,
  pageTitle: `Edit ${config?.entityNames?.singular}`,
  breadcrumbs: [
    {
      path: "/quick-setup",
      title: "Home",
    },
    {
      path: `/quick-setup/${config?.slugs?.plural}`,
      title: config?.entityNames?.plural,
    },
    {
      path: "",
      title: `Edit ${config?.entityNames?.singular}`,
    },
  ],
  components: [
    {
      span: 8,
      component: "input",
      label: "Name",
      name: "name",
      required: true,
      placeholder: "Enter name",
      rules: [
        {
          required: true,
          message: "Name is required!",
        },
      ],
    },
    {
      span: 8,
      component: "select",
      label: "Initial",
      name: "initial",
      placeholder: "Select initial",
      required: true,
      rules: [
        {
          required: true,
          message: "Initial is required!",
        },
      ],
    },
    {
      span: 8,
      component: "select",
      label: "Company",
      name: "company",
      placeholder: "Select company",
      required: true,
      rules: [
        {
          required: true,
          message: "Company is required!",
        },
      ],
    },
    {
      span: 8,
      component: "input",
      label: "First Name",
      name: "first_name",
      required: true,
      placeholder: "Enter first name",
      rules: [
        {
          required: true,
          message: "First name is required!",
        },
      ],
    },
    {
      span: 8,
      component: "input",
      label: "Middle Name",
      name: "middle_name",
      placeholder: "Enter first name",
    },
    {
      span: 8,
      component: "input",
      label: "Last Name",
      name: "last_name",
      required: true,
      placeholder: "Enter last name",
      rules: [
        {
          required: true,
          message: "Last name is required!",
        },
      ],
    },
    {
      span: 24,
      component: "input",
      label: "Address Line 1",
      name: "address_line_1",
      required: true,
      placeholder: "Enter address line 1",
      rules: [
        {
          required: true,
          message: "Address line 1 is required!",
        },
      ],
    },
    {
      span: 24,
      component: "input",
      label: "Address Line 2",
      name: "address_line_2",
      placeholder: "Enter address line 2",
    },
    {
      span: 12,
      component: "select",
      label: "State",
      name: "state",
      placeholder: "Select state",
      required: true,
      rules: [
        {
          required: true,
          message: "State is required!",
        },
      ],
    },
    {
      span: 12,
      component: "select",
      label: "City",
      name: "city",
      placeholder: "Select city",
      required: true,
      rules: [
        {
          required: true,
          message: "City is required!",
        },
      ],
    },
    {
      span: 12,
      component: "input",
      label: "Phone Number 1",
      name: "phone_number_1",
      placeholder: "Enter phone number 1",
    },
    {
      span: 12,
      component: "input",
      label: "Phone Number 2",
      name: "phone_number_2",
      placeholder: "Enter phone number 2",
    },
    {
      span: 12,
      component: "input",
      label: "Mobile Number 1",
      name: "mobile_number_1",
      required: true,
      placeholder: "Enter mobile number 1",
      rules: [
        {
          required: true,
          message: "Mobile number 1 is required!",
        },
      ],
    },
    {
      span: 12,
      component: "input",
      label: "Mobile Number 2",
      name: "mobile_number_2",
      placeholder: "Enter mobile number 2",
    },
    {
      span: 12,
      component: "input",
      label: "Email 1",
      name: "email_1",
      required: true,
      placeholder: "Enter email 1",
      rules: [
        {
          required: true,
          message: "Email 1 is required!",
        },
      ],
    },
    {
      span: 12,
      component: "input",
      label: "Email 2",
      name: "email_2",
      placeholder: "Enter email 2",
    },
    {
      span: 12,
      component: "input",
      label: "PIN code",
      name: "pin_code",
      placeholder: "Enter PIN code",
      rules: [
        {
          pattern: /^[0-9]{6}$/,
          message: "PIN code should be 6 digits",
        },
      ],
    },
    {
      span: 12,
      component: "input",
      label: "Registration No",
      name: "registration_no",
      placeholder: "Enter registration no",
    },
    {
      span: 12,
      component: "uploader",
      label: "Registration Document",
      name: "registration_document",
      placeholder: "Upload registration document",
    },
    {
      span: 24,
      component: "input",
      type: "hidden",
      name: "registration_document",
    },
  ],
  actions: {
    onBack: () => navigate(`/quick-setup/${config?.slugs?.plural}`),
    onFinish: async (values, data) => {
      try {
        let dataToSend = values;

        Object.keys(dataToSend).forEach((key) => {
          if (dataToSend?.[key] === "") {
            delete dataToSend[key];
          }

          if (dataToSend?.[key]?.data?.id) {
            dataToSend[key] = dataToSend?.[key]?.data?.id;
          }
        });

        const response = await axios.put(
          `/${config?.slugs?.plural}/${data?.id}`,
          {
            data: dataToSend,
          }
        );

        if (response?.data) {
          return {
            success: true,
            message: `Edit ${config?.entityNames?.singular?.toLowerCase()} successfully!`,
          };
        }

        throw new Error();
      } catch (error) {
        return {
          success: false,
          message: error?.response?.data?.error?.message,
        };
      }
    },
  },
  ...config,
});

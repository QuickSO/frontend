import { Text, View } from "@react-pdf/renderer";
import styles from "./styles";

//

const Table = ({ data = [] }) => {
  return (
    <View style={styles.table}>
      <View style={styles.tableHeader}>
        <View
          style={{
            ...styles.tableHeaderCell,
            ...styles.tableHeaderCellCenter,
            borderLeftWidth: 0,
          }}
        >
          <Text>Document No.</Text>
        </View>

        <View
          style={{
            ...styles.tableHeaderCell,
            flex: 1.5,
          }}
        >
          <Text>Name</Text>
        </View>

        <View
          style={{
            ...styles.tableHeaderCell,
            flex: 1.5,
          }}
        >
          <Text>URL</Text>
        </View>
      </View>

      <View style={styles.tableBody}>
        {data.data.map((item, index) => (
          <View
            key={index}
            style={{
              ...styles.tableRow,
              borderBottomWidth: index === data?.length - 1 ? 0 : 1,
            }}
          >
            <View
              style={{
                ...styles.tableRowCell,
                ...styles.tableRowCellCenter,
                borderLeftWidth: 0,
              }}
            >
              <Text>{data.task_no}</Text>
            </View>

            <View
              style={{
                ...styles.tableRowCell,
                justifyContent: "center",
                flex: 1.5,
              }}
            >
              <Text style={styles.taskName}>{data.task_name}</Text>
            </View>

            <View
              style={{
                ...styles.tableRowCell,
                flex: 1.5,
              }}
            >
              <Text>{item.url}</Text>
            </View>
          </View>
        ))}
      </View>
    </View>
  );
};

export default Table;

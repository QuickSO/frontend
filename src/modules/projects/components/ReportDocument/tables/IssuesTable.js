import { Text, View } from "@react-pdf/renderer";
import styles from "./styles";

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
          <Text>Task No.</Text>
        </View>

        <View
          style={{
            ...styles.tableHeaderCell,
            ...styles.tableHeaderCellCenter,
          }}
        >
          <Text>Issue</Text>
        </View>

        <View
          style={{
            ...styles.tableHeaderCell,
            ...styles.tableHeaderCellCenter,
          }}
        >
          <Text style={{ textAlign: "center" }}>Risk</Text>
        </View>

        <View
          style={{
            ...styles.tableHeaderCell,
            ...styles.tableHeaderCellCenter,
          }}
        >
          <Text>Mitigation</Text>
        </View>

        <View
          style={{
            ...styles.tableHeaderCell,
            ...styles.tableHeaderCellCenter,
            // flex: 2,
          }}
        >
          <Text>Notes</Text>
        </View>
      </View>

      <View style={styles.tableBody}>
        {data?.map((item, index) => (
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
              <Text>{item?.task_no}</Text>
            </View>

            <View style={{ ...styles.tableRowCell }}>
              <Text style={styles.taskName}>{item?.issue}</Text>
            </View>

            <View
              style={{
                ...styles.tableRowCell,
              }}
            >
              <Text>{item?.risk}</Text>
            </View>

            <View
              style={{
                ...styles.tableRowCell,
              }}
            >
              <Text>{item?.mitigation}</Text>
            </View>

            <View
              style={{
                ...styles.tableRowCell,
              }}
            >
              <Text>{item?.notes}</Text>
            </View>
          </View>
        ))}
      </View>
    </View>
  );
};

export default Table;

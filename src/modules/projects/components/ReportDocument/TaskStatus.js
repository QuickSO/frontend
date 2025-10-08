import { Text, View } from "@react-pdf/renderer";
import styles from "./styles";

const TaskStatus = ({ data }) => {
  return (
    <View style={styles.stats}>
      <View style={styles.card}>
        <Text style={styles.cardValue}>{data?.in_progress}</Text>
        <Text style={styles.cardTitle}>In Progress</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardValue}>{data?.late}</Text>
        <Text style={styles.cardTitle}>Late</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardValue}>{data?.completed}</Text>
        <Text style={styles.cardTitle}>Completed</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardValue}>{data?.not_started}</Text>
        <Text style={styles.cardTitle}>Not Started</Text>
      </View>
    </View>
  );
};

export default TaskStatus;

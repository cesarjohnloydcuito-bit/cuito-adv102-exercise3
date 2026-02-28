import React, { useEffect, useState } from 'react';
import {
    Alert,
    Button,
    FlatList,
    StyleSheet,
    Text,
    TextInput,
    View
} from 'react-native';
import { QuizItem, useQuiz } from '../_context/_QuizContext';

export default function SettingsScreen() {
  const { items, addItem, editItem, deleteItem, timerSeconds, setTimerSeconds } = useQuiz();
  const [editing, setEditing] = useState<QuizItem | null>(null);
  const [question, setQuestion] = useState('');
  const [choices, setChoices] = useState('');
  const [correctIndex, setCorrectIndex] = useState('0');

  useEffect(() => {
    if (editing) {
      setQuestion(editing.question);
      setChoices(editing.choices.join(', '));
      setCorrectIndex(editing.correctAnswerIndex.toString());
    } else {
      setQuestion('');
      setChoices('');
      setCorrectIndex('0');
    }
  }, [editing]);

  function save() {
    const arr = choices.split(',').map((c) => c.trim()).filter(Boolean);
    const idx = parseInt(correctIndex, 10);
    if (!question || arr.length === 0 || isNaN(idx) || idx < 0 || idx >= arr.length) {
      Alert.alert('Invalid input', 'Please fill out all fields correctly.');
      return;
    }
    if (editing) {
      editItem(editing.id, { question, choices: arr, correctAnswerIndex: idx });
    } else {
      addItem({ question, choices: arr, correctAnswerIndex: idx });
    }
    setEditing(null);
  }

  function startEdit(item: QuizItem) {
    setEditing(item);
  }

  function cancelEdit() {
    setEditing(null);
  }

  return (
    <View style={styles.container}>
      <View style={styles.timerContainer}>
        <Text style={styles.label}>Timer (seconds):</Text>
        <TextInput
          style={styles.input}
          keyboardType="numeric"
          value={timerSeconds.toString()}
          onChangeText={(t) => {
            const n = parseInt(t, 10);
            if (!isNaN(n) && n >= 0) setTimerSeconds(n);
          }}
        />
      </View>

      <View style={styles.listHeader}>
        <Text style={styles.heading}>Quiz Items</Text>
        <Button title="Add item" onPress={() => setEditing({ id: '', question: '', choices: [], correctAnswerIndex: 0 })} />
      </View>

      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.listItem}>
            <Text style={styles.question}>{item.question}</Text>
            <View style={styles.itemButtons}>
              <Button title="Edit" onPress={() => startEdit(item)} />
              <Button title="Delete" color="red" onPress={() => deleteItem(item.id)} />
            </View>
          </View>
        )}
        ListEmptyComponent={<Text style={styles.empty}>No questions added yet.</Text>}
      />

      {editing !== null && (
        <View style={styles.form}>
          <Text style={styles.label}>Question</Text>
          <TextInput
            style={styles.input}
            value={question}
            onChangeText={setQuestion}
          />
          <Text style={styles.label}>Choices (comma separated)</Text>
          <TextInput
            style={styles.input}
            value={choices}
            onChangeText={setChoices}
          />
          <Text style={styles.label}>Correct answer index (0-based)</Text>
          <TextInput
            style={styles.input}
            keyboardType="numeric"
            value={correctIndex}
            onChangeText={setCorrectIndex}
          />
          <View style={styles.formButtons}>
            <Button title="Save" onPress={save} />
            <Button title="Cancel" color="gray" onPress={cancelEdit} />
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  timerContainer: { flexDirection: 'row', alignItems: 'center', marginBottom: 16 },
  label: { fontWeight: 'bold', marginRight: 8 },
  input: {
    borderWidth: 1,
    borderColor: '#aaa',
    padding: 8,
    flex: 1,
    borderRadius: 4,
  },
  listHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  heading: { fontSize: 18, fontWeight: 'bold' },
  listItem: { padding: 8, borderBottomWidth: 1, borderBottomColor: '#eee' },
  question: { fontSize: 16 },
  itemButtons: { flexDirection: 'row', gap: 8, marginTop: 4 },
  empty: { textAlign: 'center', marginTop: 32, color: '#666' },
  form: { marginTop: 16, padding: 8, borderWidth: 1, borderColor: '#ddd', borderRadius: 6 },
  formButtons: { flexDirection: 'row', justifyContent: 'space-around', marginTop: 8 },
});

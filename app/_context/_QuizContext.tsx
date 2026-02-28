import React, { createContext, ReactNode, useContext, useState } from 'react';
import { Alert } from 'react-native';

// Generate a simple unique ID without external dependencies, works on web
function generateId() {
  return Math.random().toString(36).substr(2, 9);
}

export interface QuizItem {
  id: string;
  question: string;
  choices: string[];
  correctAnswerIndex: number;
}

interface QuizContextType {
  items: QuizItem[];
  addItem: (item: Omit<QuizItem, 'id'>) => void;
  editItem: (id: string, item: Omit<QuizItem, 'id'>) => void;
  deleteItem: (id: string) => void;
  timerSeconds: number;
  setTimerSeconds: (sec: number) => void;
}

const QuizContext = createContext<QuizContextType | undefined>(undefined);

export function useQuiz() {
  const ctx = useContext(QuizContext);
  if (!ctx) {
    throw new Error('useQuiz must be used within a QuizProvider');
  }
  return ctx;
}

export default function QuizProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<QuizItem[]>([]);
  const [timerSeconds, setTimerSeconds] = useState<number>(60);

  function addItem(item: Omit<QuizItem, 'id'>) {
    setItems((prev) => [...prev, { id: generateId(), ...item }]);
  }

  function editItem(id: string, item: Omit<QuizItem, 'id'>) {
    setItems((prev) =>
      prev.map((q) => (q.id === id ? { ...q, ...item } : q)),
    );
  }

  function deleteItem(id: string) {
    Alert.alert('Delete', 'Are you sure you want to delete this question?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => setItems((prev) => prev.filter((q) => q.id !== id)),
      },
    ]);
  }

  return (
    <QuizContext.Provider
      value={{ items, addItem, editItem, deleteItem, timerSeconds, setTimerSeconds }}
    >
      {children}
    </QuizContext.Provider>
  );
}


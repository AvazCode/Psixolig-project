import { Component, type ReactNode } from 'react';
import { Text } from 'react-native';
import { clearData } from '../core/storage';
import { Button, Page, ui } from './ui';

type Props = { children: ReactNode };
type State = { hasError: boolean };

// Shows a readable screen instead of a blank page if rendering fails.
export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  reopen = () => this.setState({ hasError: false });

  clearAndReopen = async () => {
    await clearData();
    this.reopen();
  };

  render() {
    if (!this.state.hasError) return this.props.children;

    return (
      <Page>
        <Text style={ui.title}>Kutilmagan xato yuz berdi</Text>
        <Text style={ui.body}>
          Ilovani qayta oching. Xato takrorlansa, saqlangan ma'lumotlarni tozalab oching.
        </Text>
        <Button label="Qayta ochish" onPress={this.reopen} />
        <Button
          label="Ma'lumotlarni tozalab ochish"
          variant="outline"
          onPress={this.clearAndReopen}
        />
      </Page>
    );
  }
}

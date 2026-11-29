import React, { type ErrorInfo, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { strings } from '@/content/strings';
import { colorTokens, radius, spacing, typography } from '@/theme/tokens';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

/**
 * Global ErrorBoundary that catches unexpected render errors and shows a generic
 * user-facing fallback without exposing stack traces or internal details.
 */
export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  public state: ErrorBoundaryState = {
    hasError: false,
  };

  public static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  public componentDidCatch(_error: Error, _errorInfo: ErrorInfo): void {
    // Intentionally silent in Stage 1; never expose stack traces to the UI.
  }

  private handleReset = (): void => {
    this.setState({ hasError: false });
  };

  public render(): ReactNode {
    if (this.state.hasError) {
      return (
        <View style={styles.container}>
          <Text style={styles.title}>{strings.common.errorTitle}</Text>
          <Text style={styles.message}>{strings.common.errorMessage}</Text>
          <Pressable
            style={styles.button}
            onPress={this.handleReset}
            accessibilityRole="button"
            accessibilityLabel={strings.common.retry}
          >
            <Text style={styles.buttonText}>{strings.common.retry}</Text>
          </Pressable>
        </View>
      );
    }

    return this.props.children;
  }
}

const palette = colorTokens.light;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing['2xl'],
    backgroundColor: palette.bgCanvas,
  },
  title: {
    ...typography.screenTitle,
    color: palette.textPrimary,
    textAlign: 'center',
    marginBottom: spacing.sm,
  },
  message: {
    ...typography.body,
    color: palette.textSecondary,
    textAlign: 'center',
    marginBottom: spacing['2xl'],
  },
  button: {
    minHeight: spacing.tapMin,
    minWidth: spacing.tapMin,
    paddingHorizontal: spacing['2xl'],
    borderRadius: radius.md,
    backgroundColor: palette.actionPrimary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: {
    ...typography.bodyMedium,
    color: palette.textOnPrimary,
  },
});

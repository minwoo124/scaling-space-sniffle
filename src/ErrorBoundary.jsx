import React from 'react';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error('ErrorBoundary caught an error', error, info);
    // store info so we can display component stack in the UI for debugging
    try {
      this.setState({ error, info });
    } catch (e) {
      // ignore
    }
  }

  render() {
    if (this.state.error) {
      const stack = (this.state.info && this.state.info.componentStack) || '';
      return (
        <div style={{ padding: 20 }}>
          <h2>오류가 발생했습니다</h2>
          <pre style={{ whiteSpace: 'pre-wrap', color: '#b00020' }}>{String(this.state.error)}{this.state.error && this.state.error.stack ? '\n\n' + this.state.error.stack : ''}</pre>
          {stack ? (
            <div style={{ marginTop: 12 }}>
              <h4>컴포넌트 스택</h4>
              <pre style={{ whiteSpace: 'pre-wrap' }}>{stack}</pre>
            </div>
          ) : null}
          <div style={{ marginTop: 12 }}>
            <button onClick={() => this.setState({ error: null, info: null })}>다시 시도</button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

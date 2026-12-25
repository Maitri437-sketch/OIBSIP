import { Component } from 'react';
import PizzaFallback3D from './PizzaFallback3D';

class SceneErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch() {
    // Gracefully downgrade to CSS-3D fallback without throwing console storms
  }

  render() {
    if (this.state.hasError) {
      return <PizzaFallback3D caption="Interactive Studio Fallback" />;
    }
    return this.props.children;
  }
}

export default SceneErrorBoundary;

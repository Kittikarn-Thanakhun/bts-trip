import { Component } from 'react'

export default class ErrorBoundary extends Component {
  state = { hasError: false }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  componentDidCatch(error, info) {
    console.error('Application rendering failed:', error, info.componentStack)
  }

  render() {
    if (!this.state.hasError) return this.props.children
    const isThai = document.documentElement.lang === 'th'
    return (
      <main className="error-screen" role="alert">
        <h1>{isThai ? 'เกิดข้อผิดพลาดที่ไม่คาดคิด' : 'Something unexpected happened'}</h1>
        <p>{isThai ? 'ลองโหลดส่วนนี้อีกครั้ง หรือรีเฟรชหน้าเพื่อเริ่มใหม่' : 'Try loading this section again, or refresh the page to start over.'}</p>
        <button type="button" onClick={() => this.setState({ hasError: false })}>{isThai ? 'ลองอีกครั้ง' : 'Try again'}</button>
      </main>
    )
  }
}

// Content script for Suno.com token capture

class SunoTokenCapture {
  constructor() {
    this.initializeCapture()
  }

  initializeCapture() {
    console.log('Suno Token Capture initialized')
    
    // Listen for messages from background script
    chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
      if (message.type === 'TOKEN_CAPTURED') {
        this.showTokenCapturedNotification(message.token)
      }
    })

    // Monitor network requests for tokens
    this.monitorNetworkRequests()
    
    // Monitor localStorage for tokens
    this.monitorLocalStorage()
    
    // Monitor sessionStorage for tokens
    this.monitorSessionStorage()
  }

  monitorNetworkRequests() {
    // Override fetch to capture tokens
    const originalFetch = window.fetch
    window.fetch = async (...args) => {
      const response = await originalFetch(...args)
      
      // Check if this is a Suno API request
      if (args[0] && typeof args[0] === 'string' && args[0].includes('api.suno.ai')) {
        this.extractTokenFromRequest(args[1])
      }
      
      return response
    }

    // Override XMLHttpRequest to capture tokens
    const originalXHROpen = XMLHttpRequest.prototype.open
    XMLHttpRequest.prototype.open = function(method, url, ...args) {
      this._url = url
      return originalXHROpen.call(this, method, url, ...args)
    }

    const originalXHRSend = XMLHttpRequest.prototype.send
    XMLHttpRequest.prototype.send = function(data) {
      if (this._url && this._url.includes('api.suno.ai')) {
        this.extractTokenFromRequest({ body: data })
      }
      return originalXHRSend.call(this, data)
    }
  }

  extractTokenFromRequest(requestConfig) {
    try {
      // Check headers
      if (requestConfig && requestConfig.headers) {
        const authHeader = requestConfig.headers.Authorization || requestConfig.headers.authorization
        if (authHeader && authHeader.startsWith('Bearer ')) {
          const token = authHeader.substring(7)
          this.captureToken(token, 'request_header')
        }
      }

      // Check body for tokens
      if (requestConfig && requestConfig.body) {
        try {
          const body = typeof requestConfig.body === 'string' ? 
            JSON.parse(requestConfig.body) : requestConfig.body
          
          if (body && body.token) {
            this.captureToken(body.token, 'request_body')
          }
        } catch (error) {
          // Ignore JSON parse errors
        }
      }
    } catch (error) {
      console.error('Error extracting token from request:', error)
    }
  }

  monitorLocalStorage() {
    const originalSetItem = localStorage.setItem
    localStorage.setItem = function(key, value) {
      const result = originalSetItem.call(this, key, value)
      
      // Check if this looks like a token
      if (key.toLowerCase().includes('token') || key.toLowerCase().includes('auth')) {
        try {
          const tokenData = JSON.parse(value)
          if (tokenData && tokenData.token) {
            window.sunoTokenCapture?.captureToken(tokenData.token, 'localStorage')
          }
        } catch (error) {
          // If not JSON, check if it's a plain token
          if (typeof value === 'string' && value.length > 20) {
            window.sunoTokenCapture?.captureToken(value, 'localStorage')
          }
        }
      }
      
      return result
    }
  }

  monitorSessionStorage() {
    const originalSetItem = sessionStorage.setItem
    sessionStorage.setItem = function(key, value) {
      const result = originalSetItem.call(this, key, value)
      
      // Check if this looks like a token
      if (key.toLowerCase().includes('token') || key.toLowerCase().includes('auth')) {
        try {
          const tokenData = JSON.parse(value)
          if (tokenData && tokenData.token) {
            window.sunoTokenCapture?.captureToken(tokenData.token, 'sessionStorage')
          }
        } catch (error) {
          // If not JSON, check if it's a plain token
          if (typeof value === 'string' && value.length > 20) {
            window.sunoTokenCapture?.captureToken(value, 'sessionStorage')
          }
        }
      }
      
      return result
    }
  }

  async captureToken(token, source) {
    try {
      // Send token to background script
      await chrome.runtime.sendMessage({
        type: 'CAPTURE_TOKEN',
        token: token,
        metadata: {
          source: source,
          url: window.location.href,
          timestamp: new Date().toISOString()
        }
      })

      console.log('Token captured from:', source)
    } catch (error) {
      console.error('Error capturing token:', error)
    }
  }

  showTokenCapturedNotification(token) {
    // Create notification element
    const notification = document.createElement('div')
    notification.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      background: #00FFE7;
      color: #000;
      padding: 12px 16px;
      border-radius: 8px;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      font-size: 14px;
      font-weight: 500;
      z-index: 10000;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
      animation: slideIn 0.3s ease-out;
    `

    notification.innerHTML = `
      <div style="display: flex; align-items: center; gap: 8px;">
        <div style="width: 8px; height: 8px; background: #000; border-radius: 50%;"></div>
        <span>Token captured!</span>
      </div>
    `

    // Add animation styles
    const style = document.createElement('style')
    style.textContent = `
      @keyframes slideIn {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
      }
    `
    document.head.appendChild(style)

    // Add to page
    document.body.appendChild(notification)

    // Remove after 3 seconds
    setTimeout(() => {
      notification.style.animation = 'slideIn 0.3s ease-out reverse'
      setTimeout(() => {
        if (notification.parentNode) {
          notification.parentNode.removeChild(notification)
        }
      }, 300)
    }, 3000)
  }

  // Scan existing storage for tokens
  scanExistingTokens() {
    try {
      // Check localStorage
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i)
        if (key && (key.toLowerCase().includes('token') || key.toLowerCase().includes('auth'))) {
          const value = localStorage.getItem(key)
          if (value) {
            try {
              const tokenData = JSON.parse(value)
              if (tokenData && tokenData.token) {
                this.captureToken(tokenData.token, 'localStorage_existing')
              }
            } catch (error) {
              if (typeof value === 'string' && value.length > 20) {
                this.captureToken(value, 'localStorage_existing')
              }
            }
          }
        }
      }

      // Check sessionStorage
      for (let i = 0; i < sessionStorage.length; i++) {
        const key = sessionStorage.key(i)
        if (key && (key.toLowerCase().includes('token') || key.toLowerCase().includes('auth'))) {
          const value = sessionStorage.getItem(key)
          if (value) {
            try {
              const tokenData = JSON.parse(value)
              if (tokenData && tokenData.token) {
                this.captureToken(tokenData.token, 'sessionStorage_existing')
              }
            } catch (error) {
              if (typeof value === 'string' && value.length > 20) {
                this.captureToken(value, 'sessionStorage_existing')
              }
            }
          }
        }
      }
    } catch (error) {
      console.error('Error scanning existing tokens:', error)
    }
  }
}

// Initialize token capture
window.sunoTokenCapture = new SunoTokenCapture()

// Scan existing tokens after a short delay
setTimeout(() => {
  window.sunoTokenCapture.scanExistingTokens()
}, 1000)

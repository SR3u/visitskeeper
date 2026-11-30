import React from 'react'
import GoogleSearchBar from './GoogleSearchBar'
import {AuthProvider, useAuth} from './AuthContext'
import LoginView from './LoginView'

//npm install @mui/material @emotion/react @emotion/styled
//npm install @mui/x-data-grid

function AppContent() {
    const {isAuthenticated, loading} = useAuth()
    if (loading) {
        return null
    }
    if (!isAuthenticated) {
        return <LoginView/>
    }
    return <GoogleSearchBar/>
}

function App() {
    return (
        <AuthProvider>
            <div className="App">
                <AppContent/>
            </div>
        </AuthProvider>
    )
}

export default App

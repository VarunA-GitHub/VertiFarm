import React, { createContext, useContext, useState, useEffect } from "react";
import { useAuth } from './AuthContext';
import { useFarming } from './FarmingContext';

const AlertContext = createContext();

export function useAlertContext() {
    return useContext(AlertContext);
}

export function AlertProvider({ children }) {
    const [alerts, setAlerts] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const { user } = useAuth();
    const { apiUrl } = useFarming();

    // Fetch alerts from Firestore
    const fetchAlerts = async () => {
        if (!user) return;
        
        try {
            setLoading(true);
            setError(null);
            
            const response = await fetch(`${apiUrl}/alerts`, {
                headers: {
                    'Authorization': `Bearer ${await user.getIdToken()}`,
                    'Content-Type': 'application/json'
                }
            });
            
            if (!response.ok) {
                throw new Error('Failed to fetch alerts');
            }
            
            const data = await response.json();
            setAlerts(data);
        } catch (err) {
            setError(err.message);
            console.error('Error fetching alerts:', err);
        } finally {
            setLoading(false);
        }
    };

    // Fetch alerts on mount and when user changes
    useEffect(() => {
        fetchAlerts();
    }, [user]);

    // Add a new alert (for local testing)
    function addAlert({ type, message, sensor, pot }) {
        setAlerts(prev => [
            ...prev,
            {
                id: Date.now().toString(),
                type,
                message,
                sensor,
                pot,
                status: "active",
                timestamp: new Date().toISOString(),
            },
        ]);
    }

    // Resolve an alert
    const resolveAlert = async (alertId) => {
        if (!user) return;
        
        try {
            const response = await fetch(`${apiUrl}/alerts/${alertId}/resolve`, {
                method: 'PUT',
                headers: {
                    'Authorization': `Bearer ${await user.getIdToken()}`,
                    'Content-Type': 'application/json'
                }
            });
            
            if (!response.ok) {
                throw new Error('Failed to resolve alert');
            }
            
            // Update local state
            setAlerts(prev =>
                prev.map(alert =>
                    alert.id === alertId
                        ? { ...alert, status: "resolved", resolvedAt: new Date().toISOString() }
                        : alert
                )
            );
        } catch (err) {
            setError(err.message);
            console.error('Error resolving alert:', err);
        }
    };

    // Delete an alert
    const deleteAlert = async (alertId) => {
        if (!user) return;
        
        try {
            const response = await fetch(`${apiUrl}/alerts/${alertId}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${await user.getIdToken()}`,
                    'Content-Type': 'application/json'
                }
            });
            
            if (!response.ok) {
                throw new Error('Failed to delete alert');
            }
            
            // Remove from local state
            setAlerts(prev => prev.filter(alert => alert.id !== alertId));
        } catch (err) {
            setError(err.message);
            console.error('Error deleting alert:', err);
        }
    };

    // Clear all resolved alerts
    const clearResolvedAlerts = async () => {
        if (!user) return;
        
        try {
            const response = await fetch(`${apiUrl}/alerts/clear_resolved`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${await user.getIdToken()}`,
                    'Content-Type': 'application/json'
                }
            });
            
            if (!response.ok) {
                throw new Error('Failed to clear resolved alerts');
            }
            
            // Remove resolved alerts from local state
            setAlerts(prev => prev.filter(alert => alert.status !== 'resolved'));
        } catch (err) {
            setError(err.message);
            console.error('Error clearing resolved alerts:', err);
        }
    };

    // Refresh alerts
    const refreshAlerts = () => {
        fetchAlerts();
    };

    return (
        <AlertContext.Provider value={{ 
            alerts, 
            loading, 
            error,
            addAlert, 
            resolveAlert, 
            deleteAlert,
            clearResolvedAlerts,
            refreshAlerts
        }}>
            {children}
        </AlertContext.Provider>
    );
} 
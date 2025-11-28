
import Cookie from 'js-cookie';
import { MAINTENANCE_DETAILS } from './constants';
import { Maintenance } from '@/types';
import { useEffect } from 'react';

/*
export function setMaintenanceDetails(isUnderMaintenance: boolean, maintenance: Maintenance | any) {
    Cookie.set(MAINTENANCE_DETAILS, JSON.stringify({ isUnderMaintenance, maintenance }));
}*/

export function useSetMaintenanceDetails(isUnderMaintenance: boolean, maintenance: Maintenance | any) {
    useEffect(() => {
        Cookie.set(MAINTENANCE_DETAILS, JSON.stringify({ isUnderMaintenance, maintenance }));
    }, [isUnderMaintenance, maintenance]);
}

export function getMaintenanceDetails(): {
    isUnderMaintenance: boolean | null;
    maintenance: Maintenance | null;
} {
    const maintenanceDetails = Cookie.get(MAINTENANCE_DETAILS);
    if (maintenanceDetails) {
        return JSON.parse(maintenanceDetails);
    }
    return { isUnderMaintenance: null, maintenance: null };
}
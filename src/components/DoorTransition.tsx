import React from 'react';

interface DoorTransitionProps {
  active: boolean;
  doorNumber: number;
  doorTitle: string;
}

/**
 * Clean corporate no-op shim: removes theatrical sliding blast doors so
 * navigation feels instant, crisp, and professional.
 */
export const DoorTransition: React.FC<DoorTransitionProps> = () => null;

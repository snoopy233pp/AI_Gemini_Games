/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import { VoxelData } from '../types';
import { COLORS, CONFIG } from './voxelConstants';

// Helper to prevent overlapping voxels
function setBlock(map: Map<string, VoxelData>, x: number, y: number, z: number, color: number) {
    const rx = Math.round(x);
    const ry = Math.round(y);
    const rz = Math.round(z);
    const key = `${rx},${ry},${rz}`;
    map.set(key, { x: rx, y: ry, z: rz, color });
}

function generateSphere(map: Map<string, VoxelData>, cx: number, cy: number, cz: number, r: number, col: number, sy = 1) {
    const r2 = r * r;
    const xMin = Math.floor(cx - r);
    const xMax = Math.ceil(cx + r);
    const yMin = Math.floor(cy - r * sy);
    const yMax = Math.ceil(cy + r * sy);
    const zMin = Math.floor(cz - r);
    const zMax = Math.ceil(cz + r);

    for (let x = xMin; x <= xMax; x++) {
        for (let y = yMin; y <= yMax; y++) {
            for (let z = zMin; z <= zMax; z++) {
                const dx = x - cx;
                const dy = (y - cy) / sy;
                const dz = z - cz;
                if (dx * dx + dy * dy + dz * dz <= r2) {
                    setBlock(map, x, y, z, col);
                }
            }
        }
    }
}

export const Generators = {
    Eagle: (): VoxelData[] => {
        const map = new Map<string, VoxelData>();
        // Base Branch (Light Purple / Wood) - Scaled Up
        for (let x = -12; x < 12; x++) {
            const y = Math.sin(x * 0.15) * 2;
            const z = Math.cos(x * 0.1) * 2;
            generateSphere(map, x, y, z, 2.5, COLORS.WOOD);
            // Leaves (Blue/Yellow/Red)
            if (Math.random() > 0.6) {
                const col = Math.random() > 0.5 ? COLORS.BLUE : COLORS.YELLOW;
                generateSphere(map, x, y + 2.5, z + (Math.random() - 0.5) * 4, 2.0, col);
            }
            // Red Berries
            if (Math.random() > 0.9) {
                generateSphere(map, x, y + 3, z + (Math.random() - 0.5) * 2, 1.0, COLORS.RED);
            }
        }

        // Body (Pink/Light Pink) - Scaled Up
        const EX = 0, EY = 3, EZ = 2;
        generateSphere(map, EX, EY + 8, EZ, 6.0, COLORS.DARK, 1.4);
        
        // Chest (Light Pink)
        for (let x = EX - 3; x <= EX + 3; x++) 
            for (let y = EY + 5; y <= EY + 11; y++) 
                setBlock(map, x, y, EZ + 4, COLORS.LIGHT);
        
        // Wings (Pink)
        for (let x of [-5, -6, 5, 6]) 
            for (let y = EY + 5; y <= EY + 13; y++) 
                for (let z = EZ - 3; z <= EZ + 4; z++) 
                    setBlock(map, x, y, z, COLORS.DARK);
        
        // Tail (White)
        for (let x = EX - 3; x <= EX + 3; x++) 
            for (let y = EY; y <= EY + 5; y++) 
                for (let z = EZ - 7; z <= EZ - 4; z++) 
                    setBlock(map, x, y, z, COLORS.WHITE);
        
        // Head (White)
        const HY = EY + 16, HZ = EZ + 1;
        generateSphere(map, EX, HY, HZ, 4.0, COLORS.WHITE);
        generateSphere(map, EX, HY - 2.5, HZ, 3.5, COLORS.WHITE);
        
        // Talons (Yellow)
        [[-2.5, 0], [-2.5, 1.5], [2.5, 0], [2.5, 1.5]].forEach(o => 
            setBlock(map, EX + o[0], EY + o[1] - 1, EZ, COLORS.YELLOW));
        
        // Beak (Yellow)
        [[0, 1], [0, 2], [1, 1], [-1, 1], [0, 3]].forEach(o => 
            setBlock(map, EX + o[0], HY, HZ + 3 + o[1], COLORS.YELLOW));
        
        // Eyes (Black)
        [[-2, COLORS.BLACK], [2, COLORS.BLACK]].forEach(o => 
            setBlock(map, EX + o[0], HY + 0.5, HZ + 2.5, o[1]));
        
        return Array.from(map.values());
    },

    Kitty: (): VoxelData[] => {
        const map = new Map<string, VoxelData>();
        const CX = 0, CZ = 0;
        const FLOOR = CONFIG.FLOOR_Y + 1;
        
        // Scaled up by approx 1.4x

        // Feet
        setBlock(map, CX - 3, FLOOR, CZ + 1, COLORS.WHITE);
        setBlock(map, CX + 3, FLOOR, CZ + 1, COLORS.WHITE);

        // Body (Dress - Pink/Light Pink)
        for (let y = FLOOR + 1; y <= FLOOR + 7; y++) {
            generateSphere(map, CX, y, CZ, 4.2, COLORS.DARK); 
            setBlock(map, CX, y, CZ+3, COLORS.LIGHT); // Light Pink patch
        }
        
        // Arms
        setBlock(map, CX - 5, FLOOR + 6, CZ, COLORS.WHITE);
        setBlock(map, CX + 5, FLOOR + 6, CZ, COLORS.WHITE);

        // Head (Oval - White)
        const HEAD_Y = FLOOR + 11;
        for (let x = -7; x <= 7; x++) {
            for (let y = -4; y <= 4; y++) {
                for (let z = -4; z <= 4; z++) {
                    if ((x*x)/25 + (y*y)/14 + (z*z)/14 <= 1.0) {
                        setBlock(map, CX + x, HEAD_Y + y, CZ + z, COLORS.WHITE);
                    }
                }
            }
        }

        // Ears
        [[-4, 1], [4, 1]].forEach(side => {
            const sx = side[0];
            setBlock(map, sx, HEAD_Y + 4.5, 0, COLORS.WHITE);
            setBlock(map, sx, HEAD_Y + 3.5, 0, COLORS.WHITE);
            setBlock(map, sx * 0.8, HEAD_Y + 3.5, 0, COLORS.WHITE);
        });

        // Face
        const FACE_Z = 3.5;
        setBlock(map, -3, HEAD_Y, FACE_Z, COLORS.BLACK); 
        setBlock(map, 3, HEAD_Y, FACE_Z, COLORS.BLACK);
        setBlock(map, 0, HEAD_Y - 1.5, FACE_Z, COLORS.YELLOW); // Nose

        // Whiskers
        [1, -1].forEach(dy => {
            setBlock(map, -5.5, HEAD_Y + dy * 0.8, FACE_Z - 1, COLORS.BLACK);
            setBlock(map, 5.5, HEAD_Y + dy * 0.8, FACE_Z - 1, COLORS.BLACK);
        });

        // Bow (Red)
        const BOW_X = 4.5, BOW_Y = HEAD_Y + 4;
        setBlock(map, BOW_X, BOW_Y, 1, COLORS.RED); 
        setBlock(map, BOW_X - 1.5, BOW_Y + 0.8, 1, COLORS.RED);
        setBlock(map, BOW_X + 1.5, BOW_Y + 0.8, 1, COLORS.RED);

        return Array.from(map.values());
    },

    Girl: (): VoxelData[] => {
        const map = new Map<string, VoxelData>();
        const CX = 0, CZ = 0;
        const FLOOR = CONFIG.FLOOR_Y + 1;

        // Legs
        for (let y = 0; y < 6; y++) {
            setBlock(map, -2, FLOOR + y, 0, COLORS.WHITE);
            setBlock(map, 2, FLOOR + y, 0, COLORS.WHITE);
        }
        // Shoes (Red)
        setBlock(map, -2, FLOOR, 1.5, COLORS.RED);
        setBlock(map, 2, FLOOR, 1.5, COLORS.RED);

        // Dress (Cone - Light Pink)
        for (let y = 0; y < 9; y++) {
            const r = 5.0 - y * 0.5;
            generateSphere(map, CX, FLOOR + 6 + y, CZ, r, COLORS.LIGHT);
        }

        // Torso/Arms
        setBlock(map, -3.5, FLOOR + 12, 0, COLORS.WHITE); 
        setBlock(map, 3.5, FLOOR + 12, 0, COLORS.WHITE);

        // Head
        const HEAD_Y = FLOOR + 16.5;
        generateSphere(map, CX, HEAD_Y, CZ, 3.8, COLORS.WHITE);

        // Eyes
        setBlock(map, -1.5, HEAD_Y, 3.2, COLORS.BLACK);
        setBlock(map, 1.5, HEAD_Y, 3.2, COLORS.BLACK);

        // Hair (Twin tails - Light Purple)
        for (let x = -3.5; x <= 3.5; x++) {
            for (let z = -3.5; z <= 3.5; z++) {
                if (z < -1.5 || Math.abs(x) > 2 || z > 2) { 
                    if (x * x + z * z <= 12) setBlock(map, x, HEAD_Y + 1.5, z, COLORS.WOOD);
                    if (x * x + z * z <= 12) setBlock(map, x, HEAD_Y + 3, z, COLORS.WOOD);
                }
            }
        }
        // Pigtails
        [[-4.5, 1], [4.5, 1]].forEach(side => {
            const sx = side[0];
            generateSphere(map, sx, HEAD_Y + 1.5, -1.5, 2.0, COLORS.WOOD); 
            // Tail
            for (let y = 0; y < 9; y++) {
                setBlock(map, sx + (y % 2) * 0.5, HEAD_Y - y, -2, COLORS.WOOD);
            }
            // Bows (Red)
            setBlock(map, sx, HEAD_Y + 3, -1, COLORS.RED);
        });

        return Array.from(map.values());
    },

    Bow: (): VoxelData[] => {
        const map = new Map<string, VoxelData>();
        const CENTER_Y = 0;
        
        // Knot (Red)
        generateSphere(map, 0, CENTER_Y, 0, 2.5, COLORS.RED);

        // Wings (Pink & Light Pink)
        for (let x = 1; x <= 10; x++) {
            const width = 2.0 + x * 0.8; 
            const height = 2.0 + x * 0.6;
            for (let y = -height; y <= height; y++) {
                const zThick = Math.max(0, 3 - x * 0.25); 
                for (let z = -zThick; z <= zThick; z++) { 
                     if (Math.abs(y) < 1.5 && x > 4) continue;
                     
                     // Gradient or stripe
                     const col = (x % 3 === 0) ? COLORS.LIGHT : COLORS.DARK;
                     
                     setBlock(map, x, CENTER_Y + y, z, col);
                     setBlock(map, -x, CENTER_Y + y, z, col);
                }
            }
        }
        return Array.from(map.values());
    },

    Love: (): VoxelData[] => {
        const map = new Map<string, VoxelData>();
        
        // Scaled up Heart
        for (let x = -13; x <= 13; x++) {
            for (let y = -13; y <= 13; y++) {
                 const sx = x * 0.09;
                 const sy = y * 0.09;
                 const val = Math.pow(sx*sx + sy*sy - 1, 3) - sx*sx * Math.pow(sy, 3);
                 
                 if (val <= 0) {
                     const dist = Math.sqrt(sx*sx + sy*sy);
                     const maxZ = Math.max(1, Math.round(5.0 * (1 - dist))); 

                     for(let z = -maxZ; z <= maxZ; z++) {
                         let col = COLORS.DARK;
                         if (Math.abs(z) === maxZ) col = COLORS.RED; // Rim
                         if (dist < 0.3) col = COLORS.LIGHT; // Center glow
                         
                         setBlock(map, x, y + 3, z, col);
                     }
                 }
            }
        }
        // Shine (White)
        setBlock(map, 4, 5, 3, COLORS.WHITE);
        setBlock(map, 5, 6, 3, COLORS.WHITE);

        return Array.from(map.values());
    }
};
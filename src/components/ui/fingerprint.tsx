const COLORS = [
    'bg-red-500',
    'bg-blue-500',
    'bg-green-500',
    'bg-yellow-500',
    'bg-purple-500',
    'bg-pink-500',
    'bg-indigo-500',
    'bg-orange-500',
    'bg-teal-500',
    'bg-cyan-500',
    'bg-lime-500',
    'bg-amber-500',
    'bg-violet-500',
    'bg-rose-500',
    'bg-emerald-500',
    'bg-sky-500'
];
  
interface FingerprintVisualizerProps {
    hash: string;
    boxCount?: number;
    boxSize?: number;
    className?: string;
}

export const FingerprintVisualizer = ({
    hash,
    boxCount = 32,
    className = ''
}: FingerprintVisualizerProps) => {
    const getColorIndices = (hashString: string, count: number): number[] => {
        const indices: number[] = [];
        const extendedHash = hashString.repeat(Math.ceil(count / hashString.length));
        for (let i = 0; i < count; i++) {
            const char = extendedHash[i];
            const charCode = char.charCodeAt(0);
            const colorIndex = charCode % COLORS.length;
            indices.push(colorIndex);
        }
        return indices;
    };
  
    const colorIndices = getColorIndices(hash, boxCount);
  
    return (
        <div className={`flex gap-1 h-1 bg-gray-50 dark:bg-gray-900 rounded-lg border flex-row ${className}`}>
            {colorIndices.map((colorIndex, index) => (
                <div
                    key={index}
                    className={`${COLORS[colorIndex]} rounded-sm shadow-sm flex-1 w-full`}
                    title={`Position ${index + 1}: ${hash[index % hash.length]} (${colorIndex})`}
                />
            ))}
        </div>
    );
};
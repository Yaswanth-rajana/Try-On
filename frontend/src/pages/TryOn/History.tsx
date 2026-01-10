import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Clock, Download, Search } from 'lucide-react';
import { toast } from 'sonner';
import { userService } from '../../services/userService';

interface HistoryItem {
    _id: string;
    image: string;
    clothingId: string;
    timestamp: string;
}

const History = () => {
    const [historyItems, setHistoryItems] = useState<HistoryItem[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchHistory();
    }, []);

    const fetchHistory = async () => {
        try {
            const data = await userService.getHistory();
            setHistoryItems(data as any);
        } catch (error) {
            console.error('Failed to fetch history:', error);
            toast.error('Failed to load history');
        } finally {
            setLoading(false);
        }
    };

    const downloadImage = (base64: string, date: string) => {
        const link = document.createElement('a');
        link.href = base64;
        link.download = `try-on-${new Date(date).toISOString().split('T')[0]}.png`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    return (
        <div className="min-h-screen bg-[#F8FAFC] p-4 lg:p-8">
            <div className="max-w-7xl mx-auto">
                <header className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-800 flex items-center gap-3">
                        <Clock className="text-blue-600" />
                        Try-On History
                    </h1>
                    <p className="text-gray-500 mt-2">View your past virtual try-on sessions.</p>
                </header>

                {loading ? (
                    <div className="flex justify-center py-20">
                        <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" aria-label="Loading history..." />
                    </div>
                ) : historyItems.length === 0 ? (
                    <div className="text-center py-20 bg-white rounded-3xl shadow-sm border border-gray-100">
                        <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6 text-gray-400">
                            <Clock size={40} />
                        </div>
                        <h2 className="text-xl font-semibold text-gray-800 mb-2">No history yet</h2>
                        <p className="text-gray-500">Your virtual try-on sessions will appear here.</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                        {historyItems.map((item, index) => (
                            <motion.div
                                key={item._id}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: index * 0.05 }}
                                className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-all border border-gray-100 group focus-within:ring-2 focus-within:ring-blue-500"
                            >
                                <div className="aspect-[3/4] relative bg-gray-100 overflow-hidden">
                                    <img src={item.image} alt="Try On Result" className="w-full h-full object-cover" />
                                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity flex items-center justify-center gap-2">
                                        <button
                                            onClick={() => downloadImage(item.image, item.timestamp)}
                                            className="p-3 bg-white text-gray-800 rounded-full hover:scale-110 transition-transform focus:outline-none focus:ring-2 focus:ring-blue-400"
                                            title="Download"
                                            aria-label="Download Image"
                                        >
                                            <Download size={20} />
                                        </button>
                                    </div>
                                </div>
                                <div className="p-4">
                                    <p className="text-sm text-gray-500">
                                        {new Date(item.timestamp).toLocaleDateString(undefined, {
                                            year: 'numeric',
                                            month: 'long',
                                            day: 'numeric',
                                            hour: '2-digit',
                                            minute: '2-digit'
                                        })}
                                    </p>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default History;

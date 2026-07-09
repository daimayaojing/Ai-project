import React, { useState } from 'react';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
    Accordion,
} from '@/components/ui/accordion';
import { Popover, message } from 'antd';
import {
    EllipsisVertical,
} from 'lucide-react';
import './index.less';
import { deleteHistoryAPi } from '@/models/request';

interface HistoryProps {
    apiData: [{
        id: number | string;
        title: string;
        updated_at: string;
        created_at: string;
    }];
    historyHandle(id: number | string): void;
    getHistoryHandle(): void;
}
function HistoryPart(props: HistoryProps) {
    const { apiData, historyHandle, getHistoryHandle } = props;
    const [open, setOpen] = useState();

    const deleteHandle = async (id: number | string) => {
        console.log(id)
        const res = await deleteHistoryAPi(id)
        setOpen(false);
        if (res.ok) {
            message.success('删除成功')
            getHistoryHandle()

        } else {
            message.error('删除失败')
        }
    };

    const handleOpenChange = (id: number | string) => {
        console.log(id)
        setOpen(id);
    };
console.log(apiData)
    return (
        <>
            <div className="text-[#999]" style={{ padding: '10px 0 5px 0' }}>历史记录</div>
            {/* 合规风险列表 */}
            {apiData.map((item) => (
                <div key={item?.id} className="self-bg">
                    <span className="font-medium text-[#1e293b]" style={{ cursor: 'pointer' }} onClick={() => historyHandle(item?.id)} >{item?.title}</span>
                    <Popover
                        content={() => <div className='self-pop' onClick={() => deleteHandle(item?.id)}>删除</div>}
                        trigger="click"
                        open={open === item?.id}
                        onOpenChange={() => handleOpenChange(item?.id)}
                    >
                        <EllipsisVertical className="self-esv" />
                    </Popover>

                </div>
            ))}
        </>
    )
}

export default HistoryPart;
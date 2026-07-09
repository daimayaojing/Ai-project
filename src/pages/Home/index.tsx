
import { Button, message, Upload } from 'antd';
import { useEffect, useState } from "react";
import './index.less';
import ChatInterface from './ChatInput';
import HistoryPart from './HistoryPart';
import { historyAPi, historyDetailAPi } from '@/models/request';



function HomePage() {
    const [apiData, setApiData] = useState([]);
    const [historyDetailData, setHistoryDetailData] = useState({});
    const getHistoryHandle = async () => {
        try {
            const res = await historyAPi()
            // 检查请求是否成功
            if (!res.ok) {
                throw new Error(`HTTP error! status: ${res.status}`);
            }

            // 关键一步：读取响应体
            // 假设后端返回的是 JSON 格式
            const data = await res.json();

            console.log(data); // 这才是你真正想要的服务器数据！
            setApiData(data)
        } catch (e) {
            message.error(e.message)
        }
    }

    const historyHandle = async (session_id: string) => {
        try {
            const res = await historyDetailAPi(session_id)
            // 检查请求是否成功
            if (!res.ok) {
                throw new Error(`HTTP error! status: ${res.status}`);
            }

            // 关键一步：读取响应体
            // 假设后端返回的是 JSON 格式
            const data = await res.json();
            setHistoryDetailData(data)

            console.log(data); // 这才是你真正想要的服务器数据！
        }catch(e){
            message.error(e.message)
        }
    }

    useEffect(() => {
        setTimeout(() => {
            getHistoryHandle()
        }, 0)
    }, [])
    return (
        <div className="contentBox">
            <div className="middleBox">
                <ChatInterface historyDetailData={historyDetailData} getHistoryHandle={getHistoryHandle} />
            </div>
            <div className="rightBox">
                <HistoryPart apiData={apiData} historyHandle={historyHandle} getHistoryHandle={getHistoryHandle} />
            </div>
        </div>
    );
}
export default HomePage
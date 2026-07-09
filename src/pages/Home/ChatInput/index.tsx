import React, { useState, useEffect, useRef } from 'react';
import { List, Input, Button, Avatar, message, Spin, Image } from 'antd';
import { SendOutlined, CopyOutlined, CheckOutlined } from '@ant-design/icons';
import type { UploadProps, GetProp } from 'antd';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { getAiMessage } from '@/models/request';
import LoadComp from '@/components/LoadComp';
import './index.less';

const { TextArea } = Input;
type FileType = Parameters<GetProp<UploadProps, 'beforeUpload'>>[0];
interface ChatProps {
    fileList: FileType[];
    setFileList: React.Dispatch<React.SetStateAction<FileType[]>>;
    historyDetailData: {
        id: string,
        updated_at: string,
        messages: [{
            content: string,
            role: string,
            created_at: string,
        }]
    }
    getHistoryHandle: () => void
}
const ChatInterface = (props: ChatProps) => {
    const [messages, setMessages] = React.useState([{
        key: 1, // 使用当前时间戳作为key
        role: "assistant", // 假设当前用户发送的消息，可以扩展为其他用户或系统消息
        content: '你好，我是你的周报助理',
        loading: false,
    }]);
    const [inputValue, setInputValue] = React.useState('');
    const [messageApi, contextHolder] = message.useMessage();
    const [previewOpen, setPreviewOpen] = useState(false);
    const [previewImage, setPreviewImage] = useState('');
    const [copied, setCopied] = useState(false);
    const messagesEndRef = useRef(null);

    const { historyDetailData, getHistoryHandle } = props


    const requestHandler = async () => {
        const newMessage = {
            key: Date.now(), // 使用当前时间戳作为key
            role: 'user', // 假设当前用户发送的消息，可以扩展为其他用户或系统消息
            content: inputValue,
        };
        const aiMessage = {
            key: Date.now(), // 使用当前时间戳作为key
            role: "assistant", // 假设当前用户发送的消息，可以扩展为其他用户或系统消息
            content: '',
            loading: true,
        };
        setMessages([...messages, newMessage, aiMessage]);
        try {
            const requestReault = await getAiMessage(inputValue)

            const reader = requestReault.body!.getReader();
            const decoder = new TextDecoder();
            let fullText = '';

            while (true) {
                const { done, value } = await reader.read();
                if (done) break;

                const chunk = decoder.decode(value, { stream: true });

                // 解析 SSE 格式
                const lines = chunk.split('\n');
                for (const line of lines) {
                    if (!line.startsWith('data: ')) continue;
                    const data = line.slice(6);
                    console.log('实时输出:', data);
                    if (data === '[DONE]') {
                        getHistoryHandle()
                        return fullText;
                    }

                    const { content } = JSON.parse(data);
                    fullText += content;
                    // console.log(fullText);
                    setMessages([...messages, newMessage, {
                        ...aiMessage,
                        content: fullText,
                        loading: false,
                    }]);
                }
            }


        } catch (error) {
            console.log(error);
        }
    }
    const handleSendMessage = async () => {
        if (inputValue.trim()) {
            const newMessage = {
                key: Date.now(), // 使用当前时间戳作为key
                role: 'user', // 假设当前用户发送的消息，可以扩展为其他用户或系统消息
                content: inputValue,
            };
            setMessages([...messages, newMessage]);
            setInputValue(''); // 清空输入框
            setTimeout(requestHandler, 1000)
        } else {
            messageApi.error('请输入内容');
        }
    };

    const handleInputChange = (e) => {
        setInputValue(e.target.value);
    };
    // 复制
    const copyClick = async (content: string) => {
        await navigator.clipboard.writeText(content);
        message.success('复制成功');
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    }
    useEffect(() => {
        if (historyDetailData?.id) {
            const newMessages = historyDetailData.messages.map((message, index) => ({
                key: index,
                role: message.role,
                content: message.content,
                loading: false,
            }));
            setMessages(newMessages);
        }
    }, [historyDetailData]);
    //  前端页面自动往上滚动
    useEffect(() => {

        const el = messagesEndRef.current;
        if (el) {
            el.scrollTop = el.scrollHeight;
        }
    }, [messages]);

    return (
        <div className="chatPage">
            <div className='chatTop' ref={messagesEndRef}>
                {previewImage && (
                    <Image
                        styles={{ root: { display: 'none' } }}
                        preview={{
                            open: previewOpen,
                            onOpenChange: (visible) => setPreviewOpen(visible),
                            afterOpenChange: (visible) => !visible && setPreviewImage(''),
                        }}
                        src={previewImage}
                    />
                )}
                <List
                    itemLayout="horizontal"
                    dataSource={messages}
                    renderItem={item => (
                        <List.Item>
                            <List.Item.Meta
                                avatar={<Avatar>{item.role === "assistant" ? '周小报' : '用户'}</Avatar>} // 简化版的头像，实际应用中可能需要动态加载用户头像
                                title={item.role === "assistant" ? '周小报' : '用户'}
                                description={(<>
                                    {
                                        item.loading ? <div className='loadBox'>正在快马加鞭的输入中<LoadComp /></div> :
                                            <ReactMarkdown remarkPlugins={[remarkGfm]}>{item.content}</ReactMarkdown>
                                    }



                                    {
                                        item.role === "assistant" && item.content && !copied && (
                                            <CopyOutlined onClick={() => copyClick(item.content)} className='copieed-un' />
                                        )

                                    }
                                    {
                                        item.role === "assistant" && item.content && copied && (
                                            <CheckOutlined className='copieed' />
                                        )
                                    }
                                </>)}
                            />
                        </List.Item>
                    )}
                />
            </div>

            <div className="chatInput">

                <TextArea
                    value={inputValue}
                    onChange={handleInputChange}
                    placeholder="输入消息"
                    autoSize={{ minRows: 3, maxRows: 5 }}
                />
                <div className='chatBottom'>
                    {/* <Upload {...props}>
                        <PlusOutlined />
                    </Upload> */}
                    <Button
                        type="primary"
                        icon={<SendOutlined />}
                        onClick={handleSendMessage}
                        style={{ marginLeft: 10 }}>发送</Button>
                </div>

            </div>
        </div>
    );
};

export default ChatInterface;

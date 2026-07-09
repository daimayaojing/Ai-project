import baseUrl from './urlConfig'

export const getAiMessage = (content: string) => {
    return fetch(`${baseUrl}/user/agent`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            message: content
        }),
    })
}
// 历史列表
export const historyAPi = () => {
    return fetch(`${baseUrl}/history/sessions?user_id=default_user`, {
        method: 'GET',
        // headers: { 'Content-Type': 'application/json' },
    })
}
// 历史记录详情
export const historyDetailAPi = (session_id: string ) => {
    return fetch(`${baseUrl}/history/session/${session_id}`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
    })
}

// 删除历史记录
export const deleteHistoryAPi = (session_id: string|number ) => {
    return fetch(`${baseUrl}/history/session/${session_id}?user_id=default_user`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
    })
}

// 解析文件
interface ReviewData {
    contract_type: string;
    review_dimensions: string[];
}
export const reviewAPI = (data: ReviewData) => {
    return fetch(`${baseUrl}/api/v1/review`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    })
}

export const uploadAPI = async (formData: FormData) => {
    const response = await fetch(`${baseUrl}/api/v1/upload`, {
        method: 'POST',
        body: formData
    });

    if (!response.ok) {
        throw new Error(`上传失败: ${response.status}`);
    }

    // 直接返回解析后的 JSON 对象
    return response.json();
}



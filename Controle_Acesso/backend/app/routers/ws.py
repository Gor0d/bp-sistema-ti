from fastapi import APIRouter, WebSocket, WebSocketDisconnect
from app.websocket_manager import manager

router = APIRouter(tags=["WebSocket"])


@router.websocket("/ws/painel")
async def websocket_painel(ws: WebSocket):
    """
    Conexão WebSocket para o painel do Controle de Acesso.
    Recebe eventos: sync_leitos | novo_autorizado | autorizado_revogado
    """
    await manager.connect(ws)
    try:
        while True:
            # Mantém a conexão viva; não espera mensagens do cliente
            await ws.receive_text()
    except WebSocketDisconnect:
        manager.disconnect(ws)

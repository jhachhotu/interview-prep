import { useEffect, useRef, useState } from "react"
import { io } from "socket.io-client"

export function useWebRTC(roomId: string, userId: string) {
  const [localStream, setLocalStream] = useState<MediaStream | null>(null)
  const [remoteStream, setRemoteStream] = useState<MediaStream | null>(null)
  const [isMuted, setIsMuted] = useState(false)
  const [isVideoOff, setIsVideoOff] = useState(false)
  const [isScreenSharing, setIsScreenSharing] = useState(false)
  
  const socketRef = useRef<any>(null)
  const peerRef = useRef<RTCPeerConnection | null>(null)
  const localVideoRef = useRef<HTMLVideoElement>(null)
  const remoteVideoRef = useRef<HTMLVideoElement>(null)

  useEffect(() => {
    socketRef.current = io({ path: "/api/socket" })
    
    socketRef.current.emit("join-room", roomId, userId)

    socketRef.current.on("user-joined", handleUserJoined)
    socketRef.current.on("offer", handleOffer)
    socketRef.current.on("answer", handleAnswer)
    socketRef.current.on("ice-candidate", handleIceCandidate)

    startLocalStream()

    return () => {
      localStream?.getTracks().forEach(track => track.stop())
      peerRef.current?.close()
      socketRef.current?.disconnect()
    }
  }, [roomId, userId])

  const startLocalStream = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true })
      setLocalStream(stream)
      if (localVideoRef.current) {
        localVideoRef.current.srcObject = stream
      }
    } catch (err) {
      console.error("Error accessing media devices:", err)
    }
  }

  const createPeer = (initiator: boolean) => {
    const peer = new RTCPeerConnection({
      iceServers: [{ urls: "stun:stun.l.google.com:19302" }],
    })

    localStream?.getTracks().forEach(track => {
      peer.addTrack(track, localStream)
    })

    peer.ontrack = (event) => {
      setRemoteStream(event.streams[0])
      if (remoteVideoRef.current) {
        remoteVideoRef.current.srcObject = event.streams[0]
      }
    }

    peer.onicecandidate = (event) => {
      if (event.candidate) {
        socketRef.current.emit("ice-candidate", roomId, event.candidate)
      }
    }

    if (initiator) {
      peer.createOffer().then(offer => {
        peer.setLocalDescription(offer)
        socketRef.current.emit("offer", roomId, offer)
      })
    }

    return peer
  }

  const handleUserJoined = () => {
    peerRef.current = createPeer(true)
  }

  const handleOffer = async (offer: RTCSessionDescriptionInit) => {
    peerRef.current = createPeer(false)
    await peerRef.current.setRemoteDescription(offer)
    const answer = await peerRef.current.createAnswer()
    await peerRef.current.setLocalDescription(answer)
    socketRef.current.emit("answer", roomId, answer)
  }

  const handleAnswer = async (answer: RTCSessionDescriptionInit) => {
    await peerRef.current?.setRemoteDescription(answer)
  }

  const handleIceCandidate = async (candidate: RTCIceCandidateInit) => {
    await peerRef.current?.addIceCandidate(candidate)
  }

  const toggleMute = () => {
    if (localStream) {
      localStream.getAudioTracks()[0].enabled = isMuted
      setIsMuted(!isMuted)
    }
  }

  const toggleVideo = () => {
    if (localStream) {
      localStream.getVideoTracks()[0].enabled = isVideoOff
      setIsVideoOff(!isVideoOff)
    }
  }

  const toggleScreenShare = async () => {
    if (isScreenSharing) {
      startLocalStream()
      setIsScreenSharing(false)
    } else {
      try {
        const screenStream = await navigator.mediaDevices.getDisplayMedia({ video: true })
        const videoTrack = screenStream.getVideoTracks()[0]
        const sender = peerRef.current?.getSenders().find(s => s.track?.kind === "video")
        sender?.replaceTrack(videoTrack)
        setIsScreenSharing(true)
        videoTrack.onended = () => toggleScreenShare()
      } catch (err) {
        console.error("Error sharing screen:", err)
      }
    }
  }

  return {
    localVideoRef,
    remoteVideoRef,
    isMuted,
    isVideoOff,
    isScreenSharing,
    toggleMute,
    toggleVideo,
    toggleScreenShare,
    socket: socketRef.current,
  }
}

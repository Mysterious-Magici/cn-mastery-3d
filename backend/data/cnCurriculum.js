export const cnModules = [
  {
    id: "unit-1-fundamentals",
    unitNumber: 1,
    layerNumber: 1,
    title: "Unit 1: Network Fundamentals, Topologies & Models",
    shortTitle: "Fundamentals & OSI",
    color: "#ef4444",
    pdu: "Bits / Signals",
    animationType: "encapsulation",
    devices: ["Repeater", "Hub", "Modem", "NIC", "Cables (UTP, Fiber)"],
    summary:
      "Covers data communication fundamentals, transmission media, network topologies, switching techniques, and the OSI vs TCP/IP reference models.",
    notes: [
      "Network Types: PAN, LAN, MAN, WAN, and Internetworks.",
      "Topologies: Mesh [n(n-1)/2 links], Star (central hub), Bus (backbone cable), Ring (token passing), and Hybrid.",
      "Transmission Modes: Simplex (unidirectional), Half-Duplex (walkie-talkie), Full-Duplex (simultaneous).",
      "Switching Techniques: Circuit Switching (dedicated path), Packet Switching (Datagram & Virtual Circuit), Message Switching.",
      "OSI 7 Layers (Physical, Data Link, Network, Transport, Session, Presentation, Application) vs TCP/IP 4 Layers.",
      "Performance Metrics: Bandwidth, Throughput, Latency = Propagation + Transmission + Queuing + Processing Delay."
    ],
    formulas: [
      "Mesh Topology Links = n(n - 1) / 2",
      "Transmission Delay (Tt) = Message Size (L) / Bandwidth (B)",
      "Propagation Delay (Tp) = Distance (d) / Propagation Speed (v)"
    ],
    quiz: [
      {
        question: "How many duplex links are required for a fully connected Mesh topology with 6 nodes?",
        options: ["12", "15", "18", "30"],
        answer: 1
      },
      {
        question: "Which delay depends on the distance between sender and receiver?",
        options: ["Transmission Delay", "Queuing Delay", "Propagation Delay", "Processing Delay"],
        answer: 2
      }
    ]
  },
  {
    id: "unit-2-datalink",
    unitNumber: 2,
    layerNumber: 2,
    title: "Unit 2: Data Link Layer, Error/Flow Control & MAC",
    shortTitle: "Data Link & MAC",
    color: "#f97316",
    pdu: "Frames",
    animationType: "arq",
    devices: ["Switch", "Bridge", "Access Point"],
    summary:
      "Handles framing, physical (MAC) addressing, error detection/correction, sliding window flow control, and multiple access protocols.",
    notes: [
      "Framing Methods: Byte Count, Flag Bytes with Byte Stuffing, and Bit Stuffing (01111110).",
      "Error Detection: Single/2D Parity, Internet Checksum, and CRC (Cyclic Redundancy Check using XOR division).",
      "Error Correction: Hamming Code (2^r >= m + r + 1) to detect and correct single-bit errors.",
      "Flow Control: Stop-and-Wait ARQ, Go-Back-N ARQ (sender window = N, receiver = 1), Selective Repeat ARQ (both = N).",
      "MAC Protocols: Pure ALOHA (18.4% max efficiency), Slotted ALOHA (36.8%), CSMA/CD (Ethernet IEEE 802.3), CSMA/CA (Wi-Fi IEEE 802.11)."
    ],
    formulas: [
      "Efficiency (Stop-and-Wait) = 1 / (1 + 2a), where a = Tp / Tt",
      "Min Frame Size (CSMA/CD) = 2 * Tp * Bandwidth",
      "Pure ALOHA Max Efficiency = 1 / (2e) ≈ 18.4% | Slotted ALOHA = 1 / e ≈ 36.8%"
    ],
    quiz: [
      {
        question: "What is the maximum channel efficiency of Slotted ALOHA?",
        options: ["18.4%", "36.8%", "50.0%", "73.6%"],
        answer: 1
      },
      {
        question: "In Go-Back-N ARQ, what is the receiver window size?",
        options: ["1", "N", "N - 1", "2^k"],
        answer: 0
      }
    ]
  },
  {
    id: "unit-3-network",
    unitNumber: 3,
    layerNumber: 3,
    title: "Unit 3: Network Layer, IPv4/IPv6, Subnetting & Routing",
    shortTitle: "Network & Routing",
    color: "#eab308",
    pdu: "Packets",
    animationType: "routing",
    devices: ["Router", "Layer-3 Switch"],
    summary:
      "Covers logical addressing (IPv4/IPv6), CIDR subnetting, IP fragmentation, ARP/ICMP, and Distance Vector vs Link State routing.",
    notes: [
      "IPv4 Header (20-60 bytes): Version, IHL, Total Length, Identification, Flags, Fragment Offset, TTL, Protocol, Checksum.",
      "Classful Addressing (A, B, C, D, E) vs Classless Inter-Domain Routing (CIDR) and VLSM Subnetting.",
      "IPv6 (128-bit): Fixed 40-byte header, no checksum, no router fragmentation, hex notation.",
      "Routing Algorithms: Distance Vector (RIP, Bellman-Ford, Count-to-Infinity problem) vs Link State (OSPF, Dijkstra's shortest path) vs Path Vector (BGP).",
      "Support Protocols: ARP (IP -> MAC), ICMP (Error reporting, Ping, Traceroute), NAT (Private to Public IP mapping)."
    ],
    formulas: [
      "Usable Hosts per Subnet = 2^(32 - prefix) - 2",
      "Number of Subnets = 2^(borrowed host bits)",
      "IPv4 Header Length = IHL field value * 4 bytes"
    ],
    quiz: [
      {
        question: "How many usable host IP addresses are available in a /26 IPv4 subnet?",
        options: ["30", "62", "64", "126"],
        answer: 1
      },
      {
        question: "Which routing protocol uses Bellman-Ford and suffers from the Count-to-Infinity problem?",
        options: ["OSPF", "BGP", "RIP", "ARP"],
        answer: 2
      }
    ]
  },
  {
    id: "unit-4-transport",
    unitNumber: 4,
    layerNumber: 4,
    title: "Unit 4: Transport Layer, TCP/UDP & Congestion Control",
    shortTitle: "Transport & TCP/UDP",
    color: "#22c55e",
    pdu: "Segments / Datagrams",
    animationType: "tcp-handshake",
    devices: ["Firewall", "Load Balancer", "End Hosts"],
    summary:
      "Delivers process-to-process communication via ports, TCP 3-way handshake, reliable delivery, and congestion control algorithms.",
    notes: [
      "Port Numbers (16-bit): Well-known (0-1023), Registered (1024-49151), Dynamic/Ephemeral (49152-65535).",
      "UDP: Connectionless, 8-byte fixed header, unreliable, ultra-low latency (DNS, DHCP, VoIP, Gaming).",
      "TCP: Connection-oriented, 20-60 byte header, byte-stream, full-duplex, 3-Way Handshake (SYN, SYN-ACK, ACK) & 4-Way Termination.",
      "TCP Flow Control: Advertised Receiver Window (rwnd) prevents fast sender from overwhelming slow receiver.",
      "TCP Congestion Control: Slow Start (exponential cwnd growth), Congestion Avoidance (AIMD linear growth), Fast Retransmit & Fast Recovery.",
      "QoS Traffic Shaping: Leaky Bucket (constant output rate) vs Token Bucket (allows controlled bursts)."
    ],
    formulas: [
      "Effective Window = min(cwnd, rwnd)",
      "TCP Wrap-Around Time = 2^32 bytes / Bandwidth",
      "UDP Header Size = 8 bytes (Source Port, Dest Port, Length, Checksum)"
    ],
    quiz: [
      {
        question: "During TCP Slow Start, how does the congestion window (cwnd) grow every RTT?",
        options: ["Linearly (+1 MSS)", "Exponentially (doubles)", "Remains constant", "Halves"],
        answer: 1
      },
      {
        question: "What is the fixed size of a UDP header?",
        options: ["8 bytes", "16 bytes", "20 bytes", "40 bytes"],
        answer: 0
      }
    ]
  },
  {
    id: "unit-5-application",
    unitNumber: 5,
    layerNumber: 7,
    title: "Unit 5: Session, Presentation & Application Layer Protocols",
    shortTitle: "Application Layer",
    color: "#3b82f6",
    pdu: "Data / Messages",
    animationType: "dns-http",
    devices: ["Web Server", "DNS Server", "Mail Server", "Proxy"],
    summary:
      "Explores user-facing internet protocols: DNS hierarchy, HTTP/HTTPS, Email (SMTP, POP3, IMAP), FTP, and DHCP.",
    notes: [
      "Session Layer: Dialog control, token management, and synchronization checkpoints.",
      "Presentation Layer: Translation (ASCII/UTF-8), Compression (GZIP/JPEG), and Encryption (TLS/SSL).",
      "DNS (Port 53): Hierarchical naming (Root -> TLD -> Authoritative), Recursive vs Iterative queries, Records (A, AAAA, CNAME, MX, NS).",
      "HTTP/HTTPS (Ports 80/443): Stateless request-response, Persistent vs Non-Persistent connections, Cookies, REST methods (GET, POST, PUT, DELETE).",
      "Email Protocols: SMTP (Port 25, Push protocol for sending), POP3 (Port 110, download & delete), IMAP (Port 143, sync across devices).",
      "FTP (Ports 20 Data / 21 Control) and DHCP (DORA process: Discover, Offer, Request, Acknowledge)."
    ],
    formulas: [
      "Non-Persistent HTTP = 2 RTT per object (1 RTT TCP + 1 RTT File)",
      "Persistent HTTP = 1 RTT TCP + 1 RTT per object",
      "DHCP Sequence = DORA (Discover -> Offer -> Request -> Ack)"
    ],
    quiz: [
      {
        question: "Which two ports are used by FTP for Data and Control connections respectively?",
        options: ["20 and 21", "22 and 23", "80 and 443", "53 and 67"],
        answer: 0
      },
      {
        question: "What does DORA stand for in DHCP?",
        options: [
          "Data, Order, Route, Ack",
          "Discover, Offer, Request, Acknowledge",
          "Domain, Origin, Resolve, Address",
          "Direct, Open, Receive, Accept"
        ],
        answer: 1
      }
    ]
  },
  {
    id: "unit-6-security",
    unitNumber: 6,
    layerNumber: 6,
    title: "Unit 6: Network Security, Cryptography & Firewalls",
    shortTitle: "Network Security",
    color: "#a855f7",
    pdu: "Encrypted Data",
    animationType: "encryption",
    devices: ["Firewall", "IDS / IPS", "VPN Gateway"],
    summary:
      "Covers CIA triad, Symmetric vs Asymmetric encryption (AES, RSA), Digital Signatures, TLS/SSL, IPSec, and Firewalls.",
    notes: [
      "CIA Triad: Confidentiality (encryption), Integrity (hashing/MAC), Availability (DDoS protection).",
      "Symmetric Key Cryptography: Same key for encrypt/decrypt (DES, 3DES, AES) — fast, key distribution challenge.",
      "Asymmetric Key Cryptography: Public & Private key pair (RSA, Diffie-Hellman Key Exchange, ECC).",
      "Hashing & Digital Signatures: SHA-256 for integrity; signing with sender's Private Key ensures Authentication & Non-Repudiation.",
      "Security Protocols: TLS/SSL (Transport layer HTTPS), IPSec (Network layer VPN — AH & ESP modes), Kerberos.",
      "Firewalls: Packet Filtering, Stateful Inspection, Application Proxy, and Intrusion Detection Systems (IDS)."
    ],
    formulas: [
      "RSA Encryption: C = M^e mod n | Decryption: M = C^d mod n",
      "RSA Totient: φ(n) = (p - 1)(q - 1), where n = p * q",
      "Diffie-Hellman Shared Secret: K = g^(ab) mod p"
    ],
    quiz: [
      {
        question: "To create a Digital Signature, which key does the sender use to encrypt the message digest?",
        options: ["Receiver's Public Key", "Receiver's Private Key", "Sender's Private Key", "Shared Session Key"],
        answer: 2
      },
      {
        question: "Which security protocol operates at the Network Layer to secure VPN tunnels?",
        options: ["TLS/SSL", "HTTPS", "IPSec", "SSH"],
        answer: 2
      }
    ]
  }
];
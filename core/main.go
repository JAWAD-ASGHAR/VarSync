package main

import (
	"encoding/json"
	"log"
	"net"
	"sync"
	"time"
)

// Request represents a client request
type Request struct {
	Cmd   string      `json:"cmd"`
	Key   string      `json:"key"`
	Value interface{} `json:"value"`
}

// Response represents a server response
type Response struct {
	Status string      `json:"status"`
	Data   interface{} `json:"data,omitempty"`
	Error  string      `json:"error,omitempty"`
}

// Store represents the in-memory key-value store
type Store struct {
	data map[string]interface{}
	mu   sync.RWMutex
}

// NewStore creates a new store instance
func NewStore() *Store {
	return &Store{
		data: make(map[string]interface{}),
	}
}

// Set stores a key-value pair
func (s *Store) Set(key string, value interface{}) {
	s.mu.Lock()
	defer s.mu.Unlock()
	s.data[key] = value
}

// Get retrieves a value by key
func (s *Store) Get(key string) (interface{}, bool) {
	s.mu.RLock()
	defer s.mu.RUnlock()
	value, exists := s.data[key]
	return value, exists
}

// Delete removes a key-value pair
func (s *Store) Delete(key string) bool {
	s.mu.Lock()
	defer s.mu.Unlock()
	_, exists := s.data[key]
	if exists {
		delete(s.data, key)
	}
	return exists
}

// ListKeys returns all keys in the store
func (s *Store) ListKeys() []string {
	s.mu.RLock()
	defer s.mu.RUnlock()
	keys := make([]string, 0, len(s.data))
	for key := range s.data {
		keys = append(keys, key)
	}
	return keys
}

// handleConnection processes a single client connection
func handleConnection(conn net.Conn, store *Store) {
	defer conn.Close()
	
	// Set connection timeout
	conn.SetDeadline(time.Now().Add(30 * time.Second))
	
	decoder := json.NewDecoder(conn)
	encoder := json.NewEncoder(conn)
	
	for {
		var req Request
		if err := decoder.Decode(&req); err != nil {
			log.Printf("Error decoding request: %v", err)
			return
		}
		
		var resp Response
		
		switch req.Cmd {
		case "SET":
			if req.Key == "" {
				resp = Response{Status: "error", Error: "key is required"}
			} else {
				store.Set(req.Key, req.Value)
				resp = Response{Status: "success", Data: "OK"}
			}
			
		case "GET":
			if req.Key == "" {
				resp = Response{Status: "error", Error: "key is required"}
			} else {
				value, exists := store.Get(req.Key)
				if exists {
					resp = Response{Status: "success", Data: value}
				} else {
					resp = Response{Status: "error", Error: "key not found"}
				}
			}
			
		case "DELETE":
			if req.Key == "" {
				resp = Response{Status: "error", Error: "key is required"}
			} else {
				exists := store.Delete(req.Key)
				if exists {
					resp = Response{Status: "success", Data: "OK"}
				} else {
					resp = Response{Status: "error", Error: "key not found"}
				}
			}
			
		case "LIST_KEYS":
			keys := store.ListKeys()
			resp = Response{Status: "success", Data: keys}
			
		default:
			resp = Response{Status: "error", Error: "unknown command"}
		}
		
		if err := encoder.Encode(resp); err != nil {
			log.Printf("Error encoding response: %v", err)
			return
		}
	}
}

func main() {
	store := NewStore()
	
	// Listen on TCP port 8080
	listener, err := net.Listen("tcp", ":8080")
	if err != nil {
		log.Fatalf("Failed to start server: %v", err)
	}
	defer listener.Close()
	
	log.Println("VarSync core server started on :8080")
	log.Println("Waiting for connections...")
	
	for {
		conn, err := listener.Accept()
		if err != nil {
			log.Printf("Error accepting connection: %v", err)
			continue
		}
		
		log.Printf("New connection from %s", conn.RemoteAddr())
		go handleConnection(conn, store)
	}
}

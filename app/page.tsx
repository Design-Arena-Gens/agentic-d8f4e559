'use client'

import { useState, useEffect } from 'react'
import { TrendingUp, Activity, DollarSign, AlertCircle, RefreshCw, Zap, Target, Shield } from 'lucide-react'

interface CoinAnalysis {
  symbol: string
  movementStatus: string
  reason: string
  trendStrength: string
  volumeSpike: string
  fundingRate: string
  openInterestChange: string
  volatility: string
  breakoutSignals: string
  whaleActivity: string
  riskScore: number
  confidenceLevel: string
  signal: {
    direction: string
    entry: string
    tp1: string
    tp2: string
    tp3: string
    stopLoss: string
    leverage: string
    confidence: string
  }
}

interface ScanResult {
  currentMovers: string[]
  topSetups: string[]
  analyses: CoinAnalysis[]
  finalNote: string
  timestamp: string
}

export default function Home() {
  const [scanResult, setScanResult] = useState<ScanResult | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [autoRefresh, setAutoRefresh] = useState(false)
  const [countdown, setCountdown] = useState(60)

  const performScan = async () => {
    setLoading(true)
    setError(null)

    try {
      const response = await fetch('/api/scan')
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Scan failed')
      }

      setScanResult(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to scan market')
    } finally {
      setLoading(false)
      setCountdown(60)
    }
  }

  useEffect(() => {
    performScan()
  }, [])

  useEffect(() => {
    if (!autoRefresh) return

    const interval = setInterval(() => {
      setCountdown(prev => {
        if (prev <= 1) {
          performScan()
          return 60
        }
        return prev - 1
      })
    }, 1000)

    return () => clearInterval(interval)
  }, [autoRefresh])

  const getRiskColor = (score: number) => {
    if (score <= 3) return 'text-green-400'
    if (score <= 6) return 'text-yellow-400'
    return 'text-red-400'
  }

  const getConfidenceColor = (level: string) => {
    if (level === 'High') return 'text-green-400'
    if (level === 'Medium') return 'text-yellow-400'
    return 'text-orange-400'
  }

  return (
    <div className="min-h-screen p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8 text-center">
          <h1 className="text-4xl md:text-5xl font-bold mb-3 bg-gradient-to-r from-blue-400 to-purple-500 text-transparent bg-clip-text">
            Binance Futures Scanner
          </h1>
          <p className="text-slate-400 text-lg">Real-Time Crypto Quant Analysis & Trading Signals</p>
        </div>

        <div className="mb-6 flex flex-wrap gap-4 justify-center items-center">
          <button
            onClick={performScan}
            disabled={loading}
            className="flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-700 disabled:cursor-not-allowed rounded-lg font-semibold transition-all shadow-lg hover:shadow-blue-500/50"
          >
            <RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
            {loading ? 'Scanning Markets...' : 'Scan Now'}
          </button>

          <button
            onClick={() => setAutoRefresh(!autoRefresh)}
            className={`flex items-center gap-2 px-6 py-3 rounded-lg font-semibold transition-all shadow-lg ${
              autoRefresh
                ? 'bg-green-600 hover:bg-green-700 hover:shadow-green-500/50'
                : 'bg-slate-700 hover:bg-slate-600'
            }`}
          >
            <Zap className="w-5 h-5" />
            Auto-Refresh {autoRefresh && `(${countdown}s)`}
          </button>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-900/30 border border-red-500 rounded-lg flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-red-400" />
            <span className="text-red-200">{error}</span>
          </div>
        )}

        {scanResult && (
          <div className="space-y-6">
            <div className="bg-slate-800/50 backdrop-blur border border-slate-700 rounded-xl p-6 shadow-xl">
              <div className="flex items-center gap-3 mb-4">
                <TrendingUp className="w-6 h-6 text-blue-400" />
                <h2 className="text-2xl font-bold">🚀 REAL-TIME MOVERS (Verified Market Scan)</h2>
              </div>
              <p className="text-slate-400 mb-3">Coins currently showing strong movement potential:</p>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {scanResult.currentMovers.map((coin, idx) => (
                  <div key={idx} className="bg-slate-900/50 border border-slate-600 rounded-lg p-4">
                    <div className="flex items-center gap-2">
                      <Activity className="w-4 h-4 text-green-400" />
                      <span className="font-semibold text-lg">{coin}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-gradient-to-r from-yellow-900/30 to-orange-900/30 backdrop-blur border border-yellow-600/50 rounded-xl p-6 shadow-xl">
              <div className="flex items-center gap-3 mb-4">
                <Target className="w-6 h-6 text-yellow-400" />
                <h2 className="text-2xl font-bold">⭐ DOUBLE-VERIFIED STRONGEST SETUPS</h2>
              </div>
              <p className="text-slate-300 mb-3">Top coins with highest real-time movement probability:</p>
              <div className="space-y-3">
                {scanResult.topSetups.map((setup, idx) => (
                  <div key={idx} className="bg-slate-900/70 border border-yellow-500/30 rounded-lg p-4 flex items-center gap-3">
                    <div className="text-2xl font-bold text-yellow-400">#{idx + 1}</div>
                    <div className="font-semibold text-xl">{setup}</div>
                  </div>
                ))}
              </div>
            </div>

            {scanResult.analyses.map((analysis, idx) => (
              <div key={idx} className="bg-slate-800/70 backdrop-blur border border-slate-600 rounded-xl p-6 shadow-xl">
                <div className="mb-6">
                  <h3 className="text-3xl font-bold text-blue-400 mb-2">{analysis.symbol}</h3>
                  <div className="inline-block px-4 py-2 bg-blue-600/30 border border-blue-500 rounded-full font-semibold">
                    {analysis.movementStatus}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                  <div className="space-y-3">
                    <h4 className="text-xl font-bold mb-3 flex items-center gap-2">
                      <Activity className="w-5 h-5" />
                      📊 REAL-TIME ANALYSIS
                    </h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between p-2 bg-slate-900/50 rounded">
                        <span className="text-slate-400">Reason:</span>
                        <span className="font-semibold text-right">{analysis.reason}</span>
                      </div>
                      <div className="flex justify-between p-2 bg-slate-900/50 rounded">
                        <span className="text-slate-400">Trend Strength:</span>
                        <span className="font-semibold">{analysis.trendStrength}</span>
                      </div>
                      <div className="flex justify-between p-2 bg-slate-900/50 rounded">
                        <span className="text-slate-400">Volume Spike:</span>
                        <span className="font-semibold">{analysis.volumeSpike}</span>
                      </div>
                      <div className="flex justify-between p-2 bg-slate-900/50 rounded">
                        <span className="text-slate-400">Funding Rate:</span>
                        <span className="font-semibold">{analysis.fundingRate}</span>
                      </div>
                      <div className="flex justify-between p-2 bg-slate-900/50 rounded">
                        <span className="text-slate-400">Open Interest:</span>
                        <span className="font-semibold">{analysis.openInterestChange}</span>
                      </div>
                      <div className="flex justify-between p-2 bg-slate-900/50 rounded">
                        <span className="text-slate-400">Volatility:</span>
                        <span className="font-semibold">{analysis.volatility}</span>
                      </div>
                      <div className="flex justify-between p-2 bg-slate-900/50 rounded">
                        <span className="text-slate-400">Breakout Signals:</span>
                        <span className="font-semibold text-right">{analysis.breakoutSignals}</span>
                      </div>
                      <div className="flex justify-between p-2 bg-slate-900/50 rounded">
                        <span className="text-slate-400">Whale Activity:</span>
                        <span className="font-semibold">{analysis.whaleActivity}</span>
                      </div>
                      <div className="flex justify-between p-2 bg-slate-900/50 rounded">
                        <span className="text-slate-400">Risk Score:</span>
                        <span className={`font-bold ${getRiskColor(analysis.riskScore)}`}>
                          {analysis.riskScore}/10
                        </span>
                      </div>
                      <div className="flex justify-between p-2 bg-slate-900/50 rounded">
                        <span className="text-slate-400">Confidence:</span>
                        <span className={`font-bold ${getConfidenceColor(analysis.confidenceLevel)}`}>
                          {analysis.confidenceLevel}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <h4 className="text-xl font-bold mb-3 flex items-center gap-2">
                      <DollarSign className="w-5 h-5" />
                      📈 BINANCE FUTURES SIGNAL
                    </h4>
                    <div className="bg-gradient-to-br from-green-900/30 to-blue-900/30 border-2 border-green-500/50 rounded-lg p-4 space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="text-slate-300">Direction:</span>
                        <span className={`font-bold text-lg px-3 py-1 rounded ${
                          analysis.signal.direction === 'LONG'
                            ? 'bg-green-600 text-white'
                            : 'bg-red-600 text-white'
                        }`}>
                          {analysis.signal.direction}
                        </span>
                      </div>
                      <div className="h-px bg-slate-600"></div>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-slate-300">Entry:</span>
                          <span className="font-bold text-blue-300">{analysis.signal.entry}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-green-400">TP1:</span>
                          <span className="font-bold text-green-300">{analysis.signal.tp1}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-green-400">TP2:</span>
                          <span className="font-bold text-green-300">{analysis.signal.tp2}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-green-400">TP3:</span>
                          <span className="font-bold text-green-300">{analysis.signal.tp3}</span>
                        </div>
                        <div className="h-px bg-slate-600"></div>
                        <div className="flex justify-between">
                          <span className="text-red-400">Stop Loss:</span>
                          <span className="font-bold text-red-300">{analysis.signal.stopLoss}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-300">Safe Leverage:</span>
                          <span className="font-bold text-purple-300">{analysis.signal.leverage}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-300">Confidence:</span>
                          <span className={`font-bold ${getConfidenceColor(analysis.signal.confidence)}`}>
                            {analysis.signal.confidence}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}

            <div className="bg-yellow-900/20 border-2 border-yellow-600/50 rounded-xl p-6">
              <div className="flex items-start gap-3">
                <Shield className="w-6 h-6 text-yellow-400 mt-1" />
                <div>
                  <h3 className="text-xl font-bold text-yellow-400 mb-2">⚠️ FINAL NOTE</h3>
                  <p className="text-slate-300 whitespace-pre-line">{scanResult.finalNote}</p>
                  <p className="text-slate-500 text-sm mt-3">
                    Last updated: {new Date(scanResult.timestamp).toLocaleString()}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

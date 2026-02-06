'use client'

import { useState } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import { copyToClipboard } from '@/lib/clipboard'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Loader2, Copy, Check, RefreshCw, X } from 'lucide-react'

// Agent IDs
const MANAGER_AGENT_ID = '6985d858583c2f0c6a30a834'

// TypeScript interfaces based on real response data
interface SocialSnippets {
  tweets: string[]
  hashtags_used: string[]
  voice_tone_applied: string
}

interface NewsletterBody {
  opening_hook: string
  sections: {
    heading: string
    content: string
  }[]
  key_takeaways: string[]
  call_to_action: string
}

interface Newsletter {
  subject_line: string
  preview_text: string
  body: NewsletterBody
  word_count: number
  voice_tone_applied: string
}

interface LinkedInPost {
  post_content: string
  character_count: number
  hook: string
  hashtags: string[]
  call_to_action: string
  voice_tone_applied: string
}

interface RepurposeResult {
  social_snippets: SocialSnippets
  newsletter: Newsletter
  linkedin_post: LinkedInPost
  summary: {
    blog_content_length: number
    voice_tone_requested: string
    platforms_generated: string[]
    consistency_check: string
  }
}

type VoiceTone = 'Casual' | 'Professional' | 'Conversational'
type ActiveTab = 'social' | 'newsletter' | 'linkedin'

export default function Home() {
  // Input state
  const [blogContent, setBlogContent] = useState('')
  const [voiceTone, setVoiceTone] = useState<VoiceTone>('Professional')

  // Output state
  const [result, setResult] = useState<RepurposeResult | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // UI state
  const [activeTab, setActiveTab] = useState<ActiveTab>('social')
  const [copiedStates, setCopiedStates] = useState<Record<string, boolean>>({})

  // Editable content state
  const [editableTweets, setEditableTweets] = useState<string[]>([])
  const [editableNewsletter, setEditableNewsletter] = useState<Newsletter | null>(null)
  const [editableLinkedIn, setEditableLinkedIn] = useState<LinkedInPost | null>(null)

  const MAX_CHARS = 10000
  const characterCount = blogContent.length

  const handleRepurpose = async () => {
    if (!blogContent.trim()) {
      setError('Please enter blog content')
      return
    }

    setLoading(true)
    setError(null)

    const message = `Blog Post: "${blogContent}"\n\nVoice Preference: ${voiceTone}`

    const response = await callAIAgent(message, MANAGER_AGENT_ID)

    if (response.success && response.response.status === 'success') {
      const data = response.response.result as RepurposeResult
      setResult(data)

      // Initialize editable states
      setEditableTweets([...data.social_snippets.tweets])
      setEditableNewsletter({ ...data.newsletter })
      setEditableLinkedIn({ ...data.linkedin_post })
    } else {
      setError(response.error || 'Failed to repurpose content')
    }

    setLoading(false)
  }

  const handleCopy = async (text: string, key: string) => {
    const success = await copyToClipboard(text)
    if (success) {
      setCopiedStates({ ...copiedStates, [key]: true })
      setTimeout(() => {
        setCopiedStates(prev => ({ ...prev, [key]: false }))
      }, 2000)
    }
  }

  const handleClear = () => {
    setBlogContent('')
    setResult(null)
    setEditableTweets([])
    setEditableNewsletter(null)
    setEditableLinkedIn(null)
    setError(null)
  }

  const handleRegenerate = async (platform: ActiveTab) => {
    if (!blogContent.trim()) return

    setLoading(true)
    setError(null)

    const message = `Blog Post: "${blogContent}"\n\nVoice Preference: ${voiceTone}`
    const response = await callAIAgent(message, MANAGER_AGENT_ID)

    if (response.success && response.response.status === 'success') {
      const data = response.response.result as RepurposeResult

      // Update only the regenerated platform
      if (platform === 'social') {
        setEditableTweets([...data.social_snippets.tweets])
        setResult(prev => prev ? { ...prev, social_snippets: data.social_snippets } : null)
      } else if (platform === 'newsletter') {
        setEditableNewsletter({ ...data.newsletter })
        setResult(prev => prev ? { ...prev, newsletter: data.newsletter } : null)
      } else if (platform === 'linkedin') {
        setEditableLinkedIn({ ...data.linkedin_post })
        setResult(prev => prev ? { ...prev, linkedin_post: data.linkedin_post } : null)
      }
    } else {
      setError(response.error || 'Failed to regenerate content')
    }

    setLoading(false)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-indigo-600 rounded-lg flex items-center justify-center">
              <RefreshCw className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-slate-900">Content Repurposing Hub</h1>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-sm text-slate-600">Voice Settings:</span>
            <div className="flex gap-2">
              {(['Casual', 'Professional', 'Conversational'] as VoiceTone[]).map((tone) => (
                <button
                  key={tone}
                  onClick={() => setVoiceTone(tone)}
                  className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                    voiceTone === tone
                      ? 'bg-indigo-600 text-white shadow-md'
                      : 'bg-slate-200 text-slate-700 hover:bg-slate-300'
                  }`}
                >
                  {tone}
                </button>
              ))}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="grid grid-cols-5 gap-6">
          {/* Left Panel - Input (40%) */}
          <div className="col-span-2 space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg font-semibold text-slate-900">Blog Content</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="relative">
                  <Textarea
                    value={blogContent}
                    onChange={(e) => {
                      if (e.target.value.length <= MAX_CHARS) {
                        setBlogContent(e.target.value)
                      }
                    }}
                    placeholder="Paste your blog post here..."
                    className="min-h-[500px] resize-none text-sm"
                  />
                  <div className="absolute bottom-3 right-3 flex items-center gap-2">
                    <span className={`text-xs font-medium ${
                      characterCount > MAX_CHARS * 0.9 ? 'text-red-600' : 'text-slate-500'
                    }`}>
                      {characterCount.toLocaleString()} / {MAX_CHARS.toLocaleString()}
                    </span>
                  </div>
                </div>

                {error && (
                  <div className="bg-red-50 border border-red-200 rounded-lg p-3 flex items-start gap-2">
                    <X className="w-4 h-4 text-red-600 mt-0.5 flex-shrink-0" />
                    <p className="text-sm text-red-800">{error}</p>
                  </div>
                )}

                <div className="flex gap-3">
                  <Button
                    onClick={handleRepurpose}
                    disabled={loading || !blogContent.trim()}
                    className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Repurposing...
                      </>
                    ) : (
                      'Repurpose Content'
                    )}
                  </Button>
                  <Button
                    onClick={handleClear}
                    variant="outline"
                    disabled={loading}
                  >
                    Clear
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right Panel - Output (60%) */}
          <div className="col-span-3 space-y-4">
            {/* Tabs */}
            <div className="flex gap-2 border-b border-slate-200">
              <button
                onClick={() => setActiveTab('social')}
                className={`px-6 py-3 text-sm font-medium transition-colors border-b-2 ${
                  activeTab === 'social'
                    ? 'border-indigo-600 text-indigo-600'
                    : 'border-transparent text-slate-600 hover:text-slate-900'
                }`}
              >
                Social Snippets
              </button>
              <button
                onClick={() => setActiveTab('newsletter')}
                className={`px-6 py-3 text-sm font-medium transition-colors border-b-2 ${
                  activeTab === 'newsletter'
                    ? 'border-indigo-600 text-indigo-600'
                    : 'border-transparent text-slate-600 hover:text-slate-900'
                }`}
              >
                Newsletter
              </button>
              <button
                onClick={() => setActiveTab('linkedin')}
                className={`px-6 py-3 text-sm font-medium transition-colors border-b-2 ${
                  activeTab === 'linkedin'
                    ? 'border-indigo-600 text-indigo-600'
                    : 'border-transparent text-slate-600 hover:text-slate-900'
                }`}
              >
                LinkedIn
              </button>
            </div>

            {/* Tab Content */}
            {!result ? (
              <Card>
                <CardContent className="py-20 text-center">
                  <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <RefreshCw className="w-8 h-8 text-slate-400" />
                  </div>
                  <h3 className="text-lg font-semibold text-slate-900 mb-2">No content yet</h3>
                  <p className="text-sm text-slate-600">
                    Paste your blog content and click "Repurpose Content" to get started
                  </p>
                </CardContent>
              </Card>
            ) : (
              <>
                {/* Social Snippets Tab */}
                {activeTab === 'social' && (
                  <Card>
                    <CardHeader className="flex flex-row items-center justify-between">
                      <CardTitle className="text-lg font-semibold">Twitter Thread (5 Tweets)</CardTitle>
                      <div className="flex gap-2">
                        <Button
                          onClick={() => handleCopy(editableTweets.join('\n\n'), 'all-tweets')}
                          variant="outline"
                          size="sm"
                        >
                          {copiedStates['all-tweets'] ? (
                            <>
                              <Check className="w-4 h-4 mr-2" />
                              Copied!
                            </>
                          ) : (
                            <>
                              <Copy className="w-4 h-4 mr-2" />
                              Copy All
                            </>
                          )}
                        </Button>
                        <Button
                          onClick={() => handleRegenerate('social')}
                          variant="outline"
                          size="sm"
                          disabled={loading}
                        >
                          {loading ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            <RefreshCw className="w-4 h-4" />
                          )}
                        </Button>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      {editableTweets.map((tweet, index) => (
                        <div key={index} className="bg-slate-50 rounded-lg p-4 border border-slate-200">
                          <div className="flex items-start justify-between mb-2">
                            <span className="text-xs font-semibold text-indigo-600">
                              Tweet {index + 1}
                            </span>
                            <div className="flex items-center gap-2">
                              <span className="text-xs text-slate-500">
                                {tweet.length} chars
                              </span>
                              <Button
                                onClick={() => handleCopy(tweet, `tweet-${index}`)}
                                variant="ghost"
                                size="sm"
                                className="h-7 px-2"
                              >
                                {copiedStates[`tweet-${index}`] ? (
                                  <Check className="w-3 h-3" />
                                ) : (
                                  <Copy className="w-3 h-3" />
                                )}
                              </Button>
                            </div>
                          </div>
                          <Textarea
                            value={tweet}
                            onChange={(e) => {
                              const newTweets = [...editableTweets]
                              newTweets[index] = e.target.value
                              setEditableTweets(newTweets)
                            }}
                            className="min-h-[80px] text-sm bg-white"
                          />
                        </div>
                      ))}

                      {result.social_snippets.hashtags_used.length > 0 && (
                        <div className="bg-indigo-50 rounded-lg p-4 border border-indigo-200">
                          <h4 className="text-xs font-semibold text-indigo-900 mb-2">Suggested Hashtags</h4>
                          <div className="flex flex-wrap gap-2">
                            {result.social_snippets.hashtags_used.map((tag, idx) => (
                              <span
                                key={idx}
                                className="text-xs bg-white px-3 py-1 rounded-full text-indigo-700 font-medium"
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                )}

                {/* Newsletter Tab */}
                {activeTab === 'newsletter' && editableNewsletter && (
                  <Card>
                    <CardHeader className="flex flex-row items-center justify-between">
                      <CardTitle className="text-lg font-semibold">Email Newsletter</CardTitle>
                      <div className="flex gap-2">
                        <Button
                          onClick={() => {
                            const fullNewsletter = `Subject: ${editableNewsletter.subject_line}\n\nPreview: ${editableNewsletter.preview_text}\n\n${editableNewsletter.body.opening_hook}\n\n${editableNewsletter.body.sections.map(s => `${s.heading}\n${s.content}`).join('\n\n')}\n\nKey Takeaways:\n${editableNewsletter.body.key_takeaways.map(t => `- ${t}`).join('\n')}\n\n${editableNewsletter.body.call_to_action}`
                            handleCopy(fullNewsletter, 'newsletter-all')
                          }}
                          variant="outline"
                          size="sm"
                        >
                          {copiedStates['newsletter-all'] ? (
                            <>
                              <Check className="w-4 h-4 mr-2" />
                              Copied!
                            </>
                          ) : (
                            <>
                              <Copy className="w-4 h-4 mr-2" />
                              Copy All
                            </>
                          )}
                        </Button>
                        <Button
                          onClick={() => handleRegenerate('newsletter')}
                          variant="outline"
                          size="sm"
                          disabled={loading}
                        >
                          {loading ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            <RefreshCw className="w-4 h-4" />
                          )}
                        </Button>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="space-y-3">
                        <div>
                          <label className="text-xs font-semibold text-slate-700 block mb-1">
                            Subject Line
                          </label>
                          <Input
                            value={editableNewsletter.subject_line}
                            onChange={(e) =>
                              setEditableNewsletter({
                                ...editableNewsletter,
                                subject_line: e.target.value,
                              })
                            }
                            className="bg-slate-50"
                          />
                        </div>

                        <div>
                          <label className="text-xs font-semibold text-slate-700 block mb-1">
                            Preview Text
                          </label>
                          <Input
                            value={editableNewsletter.preview_text}
                            onChange={(e) =>
                              setEditableNewsletter({
                                ...editableNewsletter,
                                preview_text: e.target.value,
                              })
                            }
                            className="bg-slate-50"
                          />
                        </div>
                      </div>

                      <div className="bg-slate-50 rounded-lg p-4 border border-slate-200">
                        <div className="flex items-center justify-between mb-3">
                          <h4 className="text-xs font-semibold text-slate-700">Opening Hook</h4>
                          <Button
                            onClick={() => handleCopy(editableNewsletter.body.opening_hook, 'hook')}
                            variant="ghost"
                            size="sm"
                            className="h-7 px-2"
                          >
                            {copiedStates['hook'] ? (
                              <Check className="w-3 h-3" />
                            ) : (
                              <Copy className="w-3 h-3" />
                            )}
                          </Button>
                        </div>
                        <Textarea
                          value={editableNewsletter.body.opening_hook}
                          onChange={(e) =>
                            setEditableNewsletter({
                              ...editableNewsletter,
                              body: {
                                ...editableNewsletter.body,
                                opening_hook: e.target.value,
                              },
                            })
                          }
                          className="min-h-[60px] text-sm bg-white"
                        />
                      </div>

                      {editableNewsletter.body.sections.map((section, index) => (
                        <div key={index} className="bg-slate-50 rounded-lg p-4 border border-slate-200">
                          <div className="flex items-center justify-between mb-3">
                            <h4 className="text-sm font-semibold text-slate-900">{section.heading}</h4>
                            <Button
                              onClick={() => handleCopy(`${section.heading}\n\n${section.content}`, `section-${index}`)}
                              variant="ghost"
                              size="sm"
                              className="h-7 px-2"
                            >
                              {copiedStates[`section-${index}`] ? (
                                <Check className="w-3 h-3" />
                              ) : (
                                <Copy className="w-3 h-3" />
                              )}
                            </Button>
                          </div>
                          <Textarea
                            value={section.content}
                            onChange={(e) => {
                              const newSections = [...editableNewsletter.body.sections]
                              newSections[index] = { ...section, content: e.target.value }
                              setEditableNewsletter({
                                ...editableNewsletter,
                                body: {
                                  ...editableNewsletter.body,
                                  sections: newSections,
                                },
                              })
                            }}
                            className="min-h-[80px] text-sm bg-white"
                          />
                        </div>
                      ))}

                      <div className="bg-indigo-50 rounded-lg p-4 border border-indigo-200">
                        <h4 className="text-xs font-semibold text-indigo-900 mb-2">Key Takeaways</h4>
                        <ul className="space-y-1">
                          {editableNewsletter.body.key_takeaways.map((takeaway, idx) => (
                            <li key={idx} className="text-sm text-indigo-800 flex items-start">
                              <span className="mr-2">•</span>
                              <span>{takeaway}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="bg-slate-50 rounded-lg p-4 border border-slate-200">
                        <div className="flex items-center justify-between mb-3">
                          <h4 className="text-xs font-semibold text-slate-700">Call to Action</h4>
                          <Button
                            onClick={() => handleCopy(editableNewsletter.body.call_to_action, 'cta')}
                            variant="ghost"
                            size="sm"
                            className="h-7 px-2"
                          >
                            {copiedStates['cta'] ? (
                              <Check className="w-3 h-3" />
                            ) : (
                              <Copy className="w-3 h-3" />
                            )}
                          </Button>
                        </div>
                        <Textarea
                          value={editableNewsletter.body.call_to_action}
                          onChange={(e) =>
                            setEditableNewsletter({
                              ...editableNewsletter,
                              body: {
                                ...editableNewsletter.body,
                                call_to_action: e.target.value,
                              },
                            })
                          }
                          className="min-h-[60px] text-sm bg-white"
                        />
                      </div>

                      <div className="text-xs text-slate-500 text-center">
                        Word count: {editableNewsletter.word_count}
                      </div>
                    </CardContent>
                  </Card>
                )}

                {/* LinkedIn Tab */}
                {activeTab === 'linkedin' && editableLinkedIn && (
                  <Card>
                    <CardHeader className="flex flex-row items-center justify-between">
                      <CardTitle className="text-lg font-semibold">LinkedIn Post</CardTitle>
                      <div className="flex gap-2">
                        <Button
                          onClick={() => handleCopy(editableLinkedIn.post_content, 'linkedin-all')}
                          variant="outline"
                          size="sm"
                        >
                          {copiedStates['linkedin-all'] ? (
                            <>
                              <Check className="w-4 h-4 mr-2" />
                              Copied!
                            </>
                          ) : (
                            <>
                              <Copy className="w-4 h-4 mr-2" />
                              Copy Post
                            </>
                          )}
                        </Button>
                        <Button
                          onClick={() => handleRegenerate('linkedin')}
                          variant="outline"
                          size="sm"
                          disabled={loading}
                        >
                          {loading ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            <RefreshCw className="w-4 h-4" />
                          )}
                        </Button>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
                        <div className="flex items-center justify-between mb-2">
                          <h4 className="text-xs font-semibold text-blue-900">Hook</h4>
                          <span className="text-xs text-blue-700">
                            (First impression is everything)
                          </span>
                        </div>
                        <p className="text-sm text-blue-800 italic">{editableLinkedIn.hook}</p>
                      </div>

                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <label className="text-xs font-semibold text-slate-700">Full Post</label>
                          <span className="text-xs text-slate-500">
                            {editableLinkedIn.character_count} / 3000 chars
                          </span>
                        </div>
                        <Textarea
                          value={editableLinkedIn.post_content}
                          onChange={(e) =>
                            setEditableLinkedIn({
                              ...editableLinkedIn,
                              post_content: e.target.value,
                              character_count: e.target.value.length,
                            })
                          }
                          className="min-h-[400px] text-sm bg-slate-50 font-sans"
                        />
                      </div>

                      <div className="bg-slate-50 rounded-lg p-4 border border-slate-200">
                        <h4 className="text-xs font-semibold text-slate-700 mb-2">Hashtags</h4>
                        <div className="flex flex-wrap gap-2">
                          {editableLinkedIn.hashtags.map((tag, idx) => (
                            <span
                              key={idx}
                              className="text-xs bg-white px-3 py-1 rounded-full text-blue-700 font-medium border border-blue-200"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="bg-green-50 rounded-lg p-4 border border-green-200">
                        <h4 className="text-xs font-semibold text-green-900 mb-2">Call to Action</h4>
                        <p className="text-sm text-green-800">{editableLinkedIn.call_to_action}</p>
                      </div>
                    </CardContent>
                  </Card>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

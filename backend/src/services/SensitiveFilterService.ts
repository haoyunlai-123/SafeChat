import { TrieNode } from '../types';

class SensitiveFilterService {
  private root: TrieNode;
  private sensitiveWords: Set<string>;

  constructor() {
    this.root = { isEnd: false, children: {} };
    this.sensitiveWords = new Set<string>();
    // 初始化一些默认敏感词
    this.addWords(['敏感词1', '敏感词2', '测试']);
  }

  /**
   * 添加敏感词
   */
  addWord(word: string): void {
    if (!word || word.trim() === '') return;
    
    let node = this.root;
    const lowerWord = word.toLowerCase();
    
    for (const char of lowerWord) {
      if (!node.children[char]) {
        node.children[char] = { isEnd: false, children: {} };
      }
      node = node.children[char];
    }
    
    node.isEnd = true;
    this.sensitiveWords.add(word);
  }

  /**
   * 批量添加敏感词
   */
  addWords(words: string[]): void {
    words.forEach(word => this.addWord(word));
  }

  /**
   * 删除敏感词
   */
  removeWord(word: string): boolean {
    if (!word || !this.sensitiveWords.has(word)) {
      return false;
    }
    
    this.sensitiveWords.delete(word);
    // 重新构建 Trie 树
    this.rebuildTrie();
    return true;
  }

  /**
   * 重新构建 Trie 树
   */
  private rebuildTrie(): void {
    this.root = { isEnd: false, children: {} };
    this.sensitiveWords.forEach(word => this.addWord(word));
  }

  /**
   * 检测文本中的敏感词
   */
  detectSensitiveWords(text: string): string[] {
    if (!text) return [];
    
    const lowerText = text.toLowerCase();
    const detectedWords: Set<string> = new Set();
    
    for (let i = 0; i < lowerText.length; i++) {
      let node = this.root;
      let currentWord = '';
      
      for (let j = i; j < lowerText.length; j++) {
        const char = lowerText[j];
        
        if (!node.children[char]) {
          break;
        }
        
        currentWord += text[j];
        node = node.children[char];
        
        if (node.isEnd) {
          detectedWords.add(currentWord);
        }
      }
    }
    
    return Array.from(detectedWords);
  }

  /**
   * 过滤文本中的敏感词（替换为 *）
   */
  filterSensitiveWords(text: string): string {
    if (!text) return text;
    
    let filteredText = text;
    const sensitiveWords = this.detectSensitiveWords(text);
    
    sensitiveWords.forEach(word => {
      const replacement = '*'.repeat(word.length);
      filteredText = filteredText.replace(new RegExp(word, 'gi'), replacement);
    });
    
    return filteredText;
  }

  /**
   * 获取所有敏感词
   */
  getSensitiveWords(): string[] {
    return Array.from(this.sensitiveWords);
  }

  /**
   * 检查文本是否包含敏感词
   */
  containsSensitiveWords(text: string): boolean {
    return this.detectSensitiveWords(text).length > 0;
  }
}

export default new SensitiveFilterService();
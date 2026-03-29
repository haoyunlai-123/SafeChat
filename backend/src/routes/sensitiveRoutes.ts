import express from 'express';
import sensitiveFilterService from '../services/SensitiveFilterService';

const router = express.Router();

/**
 * 获取敏感词列表
 */
router.get('/', (req, res) => {
  try {
    const words = sensitiveFilterService.getSensitiveWords();
    res.status(200).json({
      words,
      total: words.length
    });
  } catch (error) {
    res.status(500).json({
      error: '获取敏感词列表失败',
      code: 500
    });
  }
});

/**
 * 添加敏感词
 */
router.post('/', (req, res) => {
  try {
    const { word } = req.body;
    
    if (!word || typeof word !== 'string') {
      return res.status(400).json({
        error: '敏感词不能为空',
        code: 400
      });
    }

    sensitiveFilterService.addWord(word);
    
    res.status(200).json({
      message: '敏感词添加成功',
      word
    });
  } catch (error) {
    res.status(500).json({
      error: '添加敏感词失败',
      code: 500
    });
  }
});

/**
 * 删除敏感词
 */
router.delete('/:word', (req, res) => {
  try {
    const { word } = req.params;
    
    if (!word) {
      return res.status(400).json({
        error: '敏感词不能为空',
        code: 400
      });
    }

    const success = sensitiveFilterService.removeWord(word);
    
    if (success) {
      res.status(200).json({
        message: '敏感词删除成功',
        word
      });
    } else {
      res.status(404).json({
        error: '敏感词不存在',
        code: 404
      });
    }
  } catch (error) {
    res.status(500).json({
      error: '删除敏感词失败',
      code: 500
    });
  }
});

export default router;
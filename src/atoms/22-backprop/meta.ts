import type { AtomDef } from '../types';

const CODE = `class Value:
    def __init__(self, data, _children=()):
        self.data = data
        self.grad = 0
        self._backward = lambda: None
        self._prev = set(_children)

    def __mul__(self, other):
        out = Value(self.data * other.data, (self, other))
        def _backward():
            self.grad += other.data * out.grad
            other.grad += self.data * out.grad
        out._backward = _backward
        return out

    def __add__(self, other):
        out = Value(self.data + other.data, (self, other))
        def _backward():
            self.grad += out.grad
            other.grad += out.grad
        out._backward = _backward
        return out

    def backward(self):
        topo, visited = [], set()
        def build_topo(v):
            if v not in visited:
                visited.add(v)
                for child in v._prev:
                    build_topo(child)
                topo.append(v)
        build_topo(self)
        self.grad = 1
        for v in reversed(topo):
            v._backward()

# graph: L = (a*b + c) * f
a, b, c, f = Value(2), Value(-3), Value(10), Value(-2)
L = (a*b + c) * f
L.backward()
print(a.grad, b.grad, c.grad, f.grad)   # 6.0 -4.0 -2.0 4.0`;

export const def: AtomDef = {
  slug: 'backprop',
  num: '3.3',
  durationInFrames: 320,
  fps: 30,
  posterFrame: 300,
  frames: [
    { from: 0, at: 60, lines: [2, 3, 4, 5, 6, 9, 17, 38, 39] },
    { from: 90, at: 140, lines: [10, 11, 12, 18, 19, 20] },
    { from: 180, at: 225, lines: [25, 26, 31, 33, 34, 35] },
    { from: 250, at: 300, lines: [38, 39, 40, 41] },
  ],
  text: {
    zh: {
      title: '反向传播 / 梯度',
      subtitle:
        '反向传播不是黑魔法：每个运算记住自己的局部导数，从输出往回按链式法则乘起来、累加到叶子。micrograd 用 60 行实现了它。',
      tags: ['training', 'backprop', 'autograd', 'micrograd'],
      refs: [
        { label: 'micrograd (Karpathy)', href: 'https://github.com/karpathy/micrograd' },
        {
          label: 'PyTorch autograd',
          href: 'https://pytorch.org/tutorials/beginner/blitz/autograd_tutorial.html',
        },
      ],
      code: CODE,
      notes: [
        '前向：每个数包成 Value；运算时把「谁生了我」记进 _prev，值照常算出来——整张图就是表达式本身。',
        '每个运算自带局部导数：乘法把另一边的值乘上 out.grad；加法把 out.grad 原样分给两个输入（局部导数为 1）。',
        'backward：先拓扑排序，再从 L 反向逐节点调用 _backward，把 out.grad 乘局部导数累加到输入——链式法则的一步。',
        '真跑 micrograd：a,b,c,f 梯度为 6,−4,−2,4；中心差分验证一致；沿 −grad 走一步，L 从 −8 降到 −11.6。',
      ],
      outputs: [
        'e = −6 · d = 4 · L = −8 · edges: a,b,c,f → e → d → L',
        '∂e/∂a = b = −3 · ∂e/∂b = a = 2 · ∂d/∂e = ∂d/∂c = 1 · ∂L/∂d = f = −2 · ∂L/∂f = d = 4',
        'a.grad = 6.0 · b.grad = −4.0 · c.grad = −2.0 · f.grad = 4.0',
        'finite diff: 6.0000 / −4.0000 / −2.0000 / 4.0000 · L: −8 → −11.6 (a −= 0.1·6)',
      ],
    },
    en: {
      title: 'Backpropagation / gradients',
      subtitle:
        'Backprop is not magic: every op remembers its local derivative, then from the output we multiply backward along the chain rule and accumulate into the leaves. micrograd implements it in ~60 lines.',
      tags: ['training', 'backprop', 'autograd', 'micrograd'],
      refs: [
        { label: 'micrograd (Karpathy)', href: 'https://github.com/karpathy/micrograd' },
        {
          label: 'PyTorch autograd',
          href: 'https://pytorch.org/tutorials/beginner/blitz/autograd_tutorial.html',
        },
      ],
      code: CODE,
      notes: [
        'Forward: every number is a Value; each op records who produced it in _prev while computing data — the graph is the expression itself.',
        'Every op carries its local derivative: multiply scales by the other operand; add passes out.grad through unchanged (local derivative 1).',
        'backward: topologically sort, then walk back from L calling _backward — out.grad times the local derivative, accumulated into inputs. That is one chain-rule step.',
        'Real micrograd run: grads for a,b,c,f are 6,−4,−2,4; central differences agree; one step along −grad takes L from −8 to −11.6.',
      ],
      outputs: [
        'e = −6 · d = 4 · L = −8 · edges: a,b,c,f → e → d → L',
        '∂e/∂a = b = −3 · ∂e/∂b = a = 2 · ∂d/∂e = ∂d/∂c = 1 · ∂L/∂d = f = −2 · ∂L/∂f = d = 4',
        'a.grad = 6.0 · b.grad = −4.0 · c.grad = −2.0 · f.grad = 4.0',
        'finite diff: 6.0000 / −4.0000 / −2.0000 / 4.0000 · L: −8 → −11.6 (a −= 0.1·6)',
      ],
    },
  },
};
